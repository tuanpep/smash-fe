"use client";

import { Anchor, Button, Stack, Text } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { CodeInput } from "@/modules/ui/components/inputs/code-input";

import { resumeAfterSignIn } from "../client";
import { useAuthClient } from "../auth-client-context";
import { formatRetryTime } from "../lib/format-retry-time";
import { sanitizeNextPath } from "../lib/next-path";

import { AuthShell } from "./auth-shell";
import { SocialButtons } from "./social-buttons";
import classes from "./code-screen.module.css";

/** Dev Turnstile bypass token accepted by the fake auth client. */
const DEV_TURNSTILE_TOKEN = "dev-turnstile";

type CodeStatus =
  | { kind: "idle" }
  | { kind: "verifying" }
  | { kind: "success" }
  | { kind: "wrong"; attemptsLeft: number }
  | { kind: "expired" }
  | { kind: "locked"; retryAfterSeconds: number }
  | { kind: "resend_limited"; retryAfterSeconds: number }
  | { kind: "network_error" };

export function CodeScreen({
  email,
  initialCooldownSeconds,
  next: rawNext = null,
}: {
  email: string;
  initialCooldownSeconds: number;
  next?: string | null;
}) {
  const t = useTranslations("Auth.code");
  const tCommon = useTranslations("Common");
  const client = useAuthClient();
  const router = useRouter();
  const next = sanitizeNextPath(rawNext);

  const [code, setCode] = useState("");
  const [pinKey, setPinKey] = useState(0);
  const [status, setStatus] = useState<CodeStatus>({ kind: "idle" });
  const [cooldownSeconds, setCooldownSeconds] = useState(
    Math.max(0, initialCooldownSeconds),
  );
  const [resentFlash, setResentFlash] = useState(false);
  const verifyingRef = useRef(false);
  const resendingRef = useRef(false);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setCooldownSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  const terminal =
    status.kind === "expired" ||
    status.kind === "locked" ||
    status.kind === "resend_limited" ||
    status.kind === "success";

  const pinDisabled =
    status.kind === "verifying" ||
    status.kind === "success" ||
    status.kind === "locked" ||
    status.kind === "expired" ||
    status.kind === "resend_limited";

  const errorMessage = (() => {
    switch (status.kind) {
      case "wrong":
        return t("wrong", { count: status.attemptsLeft });
      case "expired":
        return t("expired");
      case "locked":
        return t("locked", {
          time: formatRetryTime(status.retryAfterSeconds),
        });
      case "resend_limited":
        return t("resendLimited", {
          time: formatRetryTime(status.retryAfterSeconds),
        });
      case "network_error":
        return tCommon("networkBody");
      default:
        return undefined;
    }
  })();

  function welcomeHref() {
    const params = new URLSearchParams();
    if (next) params.set("next", next);
    const query = params.toString();
    return query ? `/auth?${query}` : "/auth";
  }

  async function verify(nextCode: string) {
    if (verifyingRef.current || nextCode.length !== 6) return;
    verifyingRef.current = true;
    setStatus({ kind: "verifying" });
    try {
      const result = await client.verifyEmailCode({
        email,
        code: nextCode,
      });
      if (result.ok) {
        setStatus({ kind: "success" });
        // Let the verified state paint before resuming `next`.
        window.setTimeout(() => {
          resumeAfterSignIn(rawNext, (path) => {
            router.push(path);
          });
        }, 400);
        return;
      }
      if (result.error === "wrong_code") {
        setCode("");
        setPinKey((key) => key + 1);
        setStatus({
          kind: "wrong",
          attemptsLeft: result.attemptsLeft ?? 0,
        });
        return;
      }
      if (result.error === "expired") {
        setStatus({ kind: "expired" });
        return;
      }
      if (result.error === "locked") {
        setStatus({
          kind: "locked",
          retryAfterSeconds: result.retryAfterSeconds ?? 120,
        });
        return;
      }
      setStatus({ kind: "network_error" });
    } catch {
      setStatus({ kind: "network_error" });
    } finally {
      verifyingRef.current = false;
    }
  }

  async function handleResend() {
    if (
      cooldownSeconds > 0 ||
      status.kind === "verifying" ||
      resendingRef.current
    ) {
      return;
    }
    resendingRef.current = true;
    setResentFlash(false);
    try {
      const result = await client.sendEmailCode({
        email,
        turnstileToken: DEV_TURNSTILE_TOKEN,
      });
      if (!result.ok) {
        if (result.error === "resend_limited") {
          setStatus({
            kind: "resend_limited",
            retryAfterSeconds: result.retryAfterSeconds ?? 180,
          });
          return;
        }
        setStatus({ kind: "network_error" });
        return;
      }
      setCooldownSeconds(result.resendAvailableInSeconds);
      setCode("");
      setPinKey((key) => key + 1);
      setStatus({ kind: "idle" });
      setResentFlash(true);
    } catch {
      setStatus({ kind: "network_error" });
    } finally {
      resendingRef.current = false;
    }
  }

  const showSocialRecovery =
    status.kind === "expired" ||
    status.kind === "locked" ||
    status.kind === "resend_limited";

  return (
    <AuthShell title={t("title")}>
      <Stack gap="md" data-testid="auth-code-screen">
        <Stack gap={4}>
          <Text size="sm" data-testid="auth-code-sent-to">
            {t("sentTo", { email })}
          </Text>
          <Anchor
            component="button"
            type="button"
            size="sm"
            className={classes["change-email"]}
            onClick={() => router.push(welcomeHref())}
            data-testid="auth-change-email"
          >
            {t("changeEmail")}
          </Anchor>
          <Text size="sm" c="dimmed">
            {t("checkSpam")}
          </Text>
        </Stack>

        <div>
          <CodeInput
            key={pinKey}
            value={code}
            onChange={(value) => {
              setCode(value);
              if (status.kind === "wrong" || status.kind === "network_error") {
                setStatus({ kind: "idle" });
              }
            }}
            onComplete={(value) => {
              void verify(value);
            }}
            error={errorMessage}
            onResend={() => {
              void handleResend();
            }}
            resendLabel={t("resend")}
            resendingLabel={t("resend")}
            digitLabelTemplate={t("digitLabel", { n: "{n}", total: "{total}" })}
            cooldownSeconds={cooldownSeconds}
            disabled={pinDisabled}
            autoFocus
            showResend={!terminal || status.kind === "expired"}
          />
        </div>

        {resentFlash && status.kind === "idle" && (
          <Text
            size="sm"
            style={{ color: "var(--mantine-color-success)" }}
            data-testid="auth-code-resent"
          >
            {t("resent")}
          </Text>
        )}

        <Button
          type="button"
          onClick={() => {
            void verify(code);
          }}
          loading={status.kind === "verifying"}
          disabled={code.length !== 6 || pinDisabled}
          className={classes.verify}
          data-testid="auth-verify"
        >
          {status.kind === "verifying"
            ? t("verifying")
            : status.kind === "success"
              ? t("verified")
              : t("verify")}
        </Button>

        {showSocialRecovery && (
          <Stack gap="sm" data-testid="auth-code-recovery">
            <Text size="sm" ta="center">
              {t.rich("orSocial", {
                google: (chunks) => (
                  <Anchor href={client.getGoogleAuthUrl(rawNext)}>
                    {chunks}
                  </Anchor>
                ),
                facebook: (chunks) => (
                  <Anchor href={client.getFacebookAuthUrl(rawNext)}>
                    {chunks}
                  </Anchor>
                ),
              })}
            </Text>
            <SocialButtons next={rawNext} />
            <Anchor
              href={welcomeHref()}
              ta="center"
              size="sm"
              className={classes["other-email"]}
              data-testid="auth-use-other-email"
            >
              {t("useOtherEmail")}
            </Anchor>
          </Stack>
        )}
      </Stack>
    </AuthShell>
  );
}
