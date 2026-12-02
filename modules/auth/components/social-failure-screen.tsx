"use client";

import { Button, Stack, Text, TextInput } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useAuthClient } from "../auth-client-context";
import { normalizeEmail, validateEmail } from "../lib/email";
import { formatRetryTime } from "../lib/format-retry-time";
import { sanitizeNextPath } from "../lib/next-path";
import {
  socialFailureTitleKey,
  socialProviderForState,
  type SocialFailureState,
} from "../lib/social-state";

import { AuthShell } from "./auth-shell";
import classes from "./social-failure-screen.module.css";

/** Dev Turnstile bypass token accepted by the fake auth client. */
const DEV_TURNSTILE_TOKEN = "dev-turnstile";

type AddEmailError =
  | { kind: "required" }
  | { kind: "invalid" }
  | { kind: "rate_limited"; retryAfterSeconds: number }
  | { kind: "network_error" };

export function SocialFailureScreen({
  state,
  next: rawNext = null,
}: {
  state: SocialFailureState;
  next?: string | null;
}) {
  const t = useTranslations("Auth.social");
  const tWelcome = useTranslations("Auth.welcome");
  const tCommon = useTranslations("Common");
  const client = useAuthClient();
  const router = useRouter();
  const next = sanitizeNextPath(rawNext);
  const provider = socialProviderForState(state);
  const emailRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<AddEmailError | null>(null);
  const pendingReadyRef = useRef(state !== "facebook-no-email");

  useEffect(() => {
    if (state !== "facebook-no-email") return;
    let cancelled = false;
    void (async () => {
      try {
        await client.beginPendingSocialIdentity({
          provider: "facebook",
          providerAccountId: "fb_no_email_demo",
        });
        if (!cancelled) pendingReadyRef.current = true;
      } catch {
        if (!cancelled) setError({ kind: "network_error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [client, state]);

  const retryHref =
    provider === "google"
      ? client.getGoogleAuthUrl(rawNext)
      : client.getFacebookAuthUrl(rawNext);

  const emailHref = next ? `/auth?next=${encodeURIComponent(next)}` : "/auth";

  const errorMessage = (() => {
    if (!error) return undefined;
    switch (error.kind) {
      case "required":
        return tWelcome("emailRequired");
      case "invalid":
        return tWelcome("emailInvalid");
      case "rate_limited":
        return tWelcome("rateLimited", {
          time: formatRetryTime(error.retryAfterSeconds),
        });
      case "network_error":
        // Rendered as a dedicated role=alert below (text-safe colour).
        return undefined;
      default:
        return undefined;
    }
  })();

  async function handleAddEmail(event: FormEvent<HTMLFormElement>) {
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
      if (!pendingReadyRef.current) {
        await client.beginPendingSocialIdentity({
          provider: "facebook",
          providerAccountId: "fb_no_email_demo",
        });
        pendingReadyRef.current = true;
      }
      const result = await client.attachEmailToPendingIdentity({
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
        from: "facebook-no-email",
      });
      if (next) params.set("next", next);
      router.replace(`/auth/verify?${params.toString()}`);
    } catch {
      setError({ kind: "network_error" });
    } finally {
      setSending(false);
    }
  }

  const recoveryActions = (
    <Stack gap="sm" className={classes.actions} data-testid="social-recovery">
      <Button
        component="a"
        href={retryHref}
        className={classes.action}
        data-testid="social-try-again"
      >
        {tCommon("retry")}
      </Button>
      <Button
        component="a"
        href={emailHref}
        variant="default"
        className={classes.action}
        data-testid="social-use-email"
      >
        {t("useEmail")}
      </Button>
    </Stack>
  );

  if (state === "facebook-no-email") {
    return (
      <AuthShell title={t(socialFailureTitleKey(state))}>
        <Stack gap="md" data-testid="social-failure-facebook-no-email">
          <Text
            size="sm"
            className={classes.body}
            role="status"
            aria-live="polite"
          >
            {t("addEmailBody")}
          </Text>
          {error?.kind === "network_error" ? (
            <Text
              size="sm"
              role="alert"
              aria-live="assertive"
              style={{ color: "var(--mantine-color-error)" }}
              data-testid="social-network-error"
            >
              {tCommon("networkBody")}
            </Text>
          ) : null}

          <form
            onSubmit={handleAddEmail}
            noValidate
            data-testid="social-add-email-form"
          >
            <Stack gap="md">
              <TextInput
                ref={emailRef}
                label={tWelcome("emailLabel")}
                placeholder={tWelcome("emailPlaceholder")}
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
                data-testid="social-add-email"
              />
              <Button
                type="submit"
                loading={sending}
                loaderProps={{ type: "dots" }}
                className={classes.submit}
                data-testid="social-add-email-submit"
              >
                {sending ? tWelcome("sending") : tWelcome("submit")}
              </Button>
            </Stack>
          </form>

          {recoveryActions}
        </Stack>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t(socialFailureTitleKey(state))} titleFocusKey={state}>
      <Stack gap="md" data-testid={`social-failure-${state}`}>
        {state === "google-error" ? (
          <Text
            size="sm"
            c="dimmed"
            className={classes.body}
            role="status"
            aria-live="polite"
            data-testid="social-failure-status"
          >
            {t("googleErrorBody")}
          </Text>
        ) : null}
        {recoveryActions}
      </Stack>
    </AuthShell>
  );
}
