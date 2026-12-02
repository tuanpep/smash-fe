"use client";

import { Anchor, Button, Stack, Text, TextInput } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";

import { useAuthClient } from "../auth-client-context";
import { normalizeEmail, validateEmail } from "../lib/email";
import { formatRetryTime } from "../lib/format-retry-time";

import { AuthShell } from "./auth-shell";
import { SocialButtons } from "./social-buttons";
import classes from "./welcome-screen.module.css";

type WelcomeError =
  | { kind: "required" }
  | { kind: "invalid" }
  | { kind: "rate_limited"; retryAfterSeconds: number }
  | { kind: "network_error" };

export function WelcomeScreen() {
  const t = useTranslations("Auth.welcome");
  const tCommon = useTranslations("Common");
  const client = useAuthClient();
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<WelcomeError | null>(null);

  const errorMessage = (() => {
    if (!error) return undefined;
    switch (error.kind) {
      case "required":
        return t("emailRequired");
      case "invalid":
        return t("emailInvalid");
      case "rate_limited":
        return t("rateLimited", {
          time: formatRetryTime(error.retryAfterSeconds),
        });
      case "network_error":
        return tCommon("networkBody");
      default:
        return undefined;
    }
  })();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateEmail(email);
    if (validation === "required") {
      setError({ kind: "required" });
      emailRef.current?.focus();
      return;
    }
    if (validation === "invalid") {
      setError({ kind: "invalid" });
      emailRef.current?.focus();
      return;
    }

    setError(null);
    setSending(true);
    try {
      const result = await client.sendCode({ email: normalizeEmail(email) });
      if (!result.ok) {
        if (result.error === "rate_limited") {
          setError({
            kind: "rate_limited",
            retryAfterSeconds: result.retryAfterSeconds,
          });
        } else {
          setError({ kind: "network_error" });
        }
        return;
      }

      const params = new URLSearchParams({
        email: normalizeEmail(email),
        cooldown: String(result.resendCooldownSeconds),
      });
      router.push(`/auth/code?${params.toString()}`);
    } catch {
      setError({ kind: "network_error" });
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthShell
      title={t("title")}
      footer={
        <Text size="sm" c="dimmed" className={classes.terms}>
          {t.rich("terms", {
            terms: (chunks) => (
              <Anchor href="/terms" size="sm">
                {chunks}
              </Anchor>
            ),
            privacy: (chunks) => (
              <Anchor href="/privacy" size="sm">
                {chunks}
              </Anchor>
            ),
          })}
        </Text>
      }
    >
      <form onSubmit={handleSubmit} noValidate data-testid="auth-welcome-form">
        <Stack gap="md">
          <TextInput
            ref={emailRef}
            label={t("emailLabel")}
            placeholder={t("emailPlaceholder")}
            type="email"
            name="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(event) => {
              setEmail(event.currentTarget.value);
              if (error) setError(null);
            }}
            error={errorMessage}
            disabled={sending}
            classNames={{ input: classes.input }}
            data-testid="auth-email"
          />

          <Button
            type="submit"
            loading={sending}
            loaderProps={{ type: "dots" }}
            className={classes.submit}
            data-testid="auth-send-code"
          >
            {sending ? t("sending") : t("submit")}
          </Button>

          <Text ta="center" size="sm" c="dimmed">
            {tCommon("or")}
          </Text>

          <SocialButtons disabled={sending} />

          <Anchor
            href="/"
            ta="center"
            size="sm"
            className={classes.browse}
            data-testid="auth-browse"
          >
            {t("browse")}
          </Anchor>
        </Stack>
      </form>
    </AuthShell>
  );
}
