"use client";

import { Anchor, Button, Stack, Text, TextInput } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";

import { useAuthClient } from "../auth-client-context";
import { normalizeEmail, validateEmail } from "../lib/email";
import { formatRetryTime } from "../lib/format-retry-time";
import { sanitizeNextPath } from "../lib/next-path";

import { AuthShell } from "./auth-shell";
import { SocialButtons } from "./social-buttons";
import classes from "./welcome-screen.module.css";

/** Dev Turnstile bypass token accepted by the fake auth client. */
const DEV_TURNSTILE_TOKEN = "dev-turnstile";

type WelcomeError =
  | { kind: "required" }
  | { kind: "invalid" }
  | { kind: "rate_limited"; retryAfterSeconds: number }
  | { kind: "network_error" };

export function WelcomeScreen({
  next: rawNext = null,
}: {
  next?: string | null;
}) {
  const t = useTranslations("Auth.welcome");
  const tCommon = useTranslations("Common");
  const client = useAuthClient();
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const next = sanitizeNextPath(rawNext);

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
      const result = await client.sendEmailCode({
        email: normalizeEmail(email),
        turnstileToken: DEV_TURNSTILE_TOKEN,
      });
      if (!result.ok) {
        if (result.error === "rate_limited") {
          setError({
            kind: "rate_limited",
            retryAfterSeconds: result.retryAfterSeconds ?? 90,
          });
        } else if (result.error === "invalid_email") {
          setError({ kind: "invalid" });
        } else {
          setError({ kind: "network_error" });
        }
        return;
      }

      const params = new URLSearchParams({
        email: normalizeEmail(email),
        cooldown: String(result.resendAvailableInSeconds),
      });
      if (next) {
        params.set("next", next);
      }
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
              <Anchor href="/terms" size="sm" className={classes["terms-link"]}>
                {chunks}
              </Anchor>
            ),
            privacy: (chunks) => (
              <Anchor
                href="/privacy"
                size="sm"
                className={classes["terms-link"]}
              >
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

          <SocialButtons disabled={sending} next={rawNext} />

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
