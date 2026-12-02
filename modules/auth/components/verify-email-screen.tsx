"use client";

import { Anchor, Button, Stack, Text } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { CodeInput } from "@/modules/ui/components/inputs/code-input";

import { resumeAfterSignIn, type AuthSession } from "../client";
import { useAuthClient } from "../auth-client-context";
import { formatRetryTime } from "../lib/format-retry-time";
import { sanitizeNextPath } from "../lib/next-path";

import { AuthShell } from "./auth-shell";
import { MemberActionsBar } from "./member-actions-bar";
import classes from "./verify-email-screen.module.css";

/** Dev Turnstile bypass token accepted by the fake auth client. */
const DEV_TURNSTILE_TOKEN = "dev-turnstile";

type VerifyStatus =
  | { kind: "idle" }
  | { kind: "verifying" }
  | { kind: "success"; session: AuthSession }
  | { kind: "wrong"; attemptsLeft: number }
  | { kind: "expired" }
  | { kind: "locked"; retryAfterSeconds: number }
  | { kind: "resend_limited"; retryAfterSeconds: number }
  | { kind: "network_error" };

/**
 * Verify-your-email after Facebook no-email (FE-13) or inactive recovery.
 * Join/host/follow stay disabled until the code succeeds.
 */
export function VerifyEmailScreen({
  email,
  initialCooldownSeconds,
  next: rawNext = null,
}: {
  email: string;
  initialCooldownSeconds: number;
  next?: string | null;
}) {
  const tCode = useTranslations("Auth.code");
  const tSocial = useTranslations("Auth.social");
  const tInactive = useTranslations("Auth.inactive");
  const tCommon = useTranslations("Common");
  const client = useAuthClient();
  const router = useRouter();
  const next = sanitizeNextPath(rawNext);

  const [code, setCode] = useState("");
  const [pinKey, setPinKey] = useState(0);
  const [status, setStatus] = useState<VerifyStatus>({ kind: "idle" });
  const [session, setSession] = useState<AuthSession | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(
    Math.max(0, initialCooldownSeconds),
  );
  const verifyingRef = useRef(false);
  const resendingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        let current = await client.getSession();
        // Rehydrate a pending inactive identity after a full reload so
        // join/host/follow stay gated until the code succeeds.
        if (!current || current.user.email !== email) {
          await client.beginPendingSocialIdentity({
            provider: "facebook",
            providerAccountId: "fb_no_email_demo",
          });
          const attached = await client.attachEmailToPendingIdentity({
            email,
            turnstileToken: DEV_TURNSTILE_TOKEN,
          });
          current = attached.ok ? attached.session : await client.getSession();
        }
        if (!cancelled) setSession(current);
      } catch {
        if (!cancelled) setStatus({ kind: "network_error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [client, email]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setCooldownSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  const pinDisabled =
    status.kind === "verifying" ||
    status.kind === "success" ||
    status.kind === "locked" ||
    status.kind === "expired" ||
    status.kind === "resend_limited";

  const errorMessage = (() => {
    switch (status.kind) {
      case "wrong":
        return tCode("wrong", { count: status.attemptsLeft });
      case "expired":
        return tCode("expired");
      case "locked":
        return tCode("locked", {
          time: formatRetryTime(status.retryAfterSeconds),
        });
      case "resend_limited":
        return tCode("resendLimited", {
          time: formatRetryTime(status.retryAfterSeconds),
        });
      case "network_error":
        return tCommon("networkBody");
      default:
        return undefined;
    }
  })();

  function changeEmailHref() {
    const params = new URLSearchParams({ state: "facebook-no-email" });
    if (next) params.set("next", next);
    return `/auth/social?${params.toString()}`;
  }

  async function verify(nextCode: string) {
    if (verifyingRef.current || nextCode.length !== 6) return;
    verifyingRef.current = true;
    setStatus({ kind: "verifying" });
    try {
      const result = await client.verifyEmailCode({ email, code: nextCode });
      if (result.ok) {
        setSession(result.session);
        setStatus({ kind: "success", session: result.session });
        // Stay on the verified screen when there is no pending intent so
        // inactive→active gating is visible (FE-13 acceptance).
        if (next) {
          window.setTimeout(() => {
            resumeAfterSignIn(rawNext, (path) => {
              router.push(path);
            });
          }, 600);
        } else {
          window.requestAnimationFrame(() => {
            document
              .querySelector<HTMLElement>('[data-testid="auth-title"]')
              ?.focus({ preventScroll: true });
          });
        }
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
    try {
      const result = await client.sendEmailCode({
        email,
        turnstileToken: DEV_TURNSTILE_TOKEN,
      });
      if (!result.ok) {
        if (
          result.error === "resend_limited" ||
          result.error === "rate_limited"
        ) {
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
    } catch {
      setStatus({ kind: "network_error" });
    } finally {
      resendingRef.current = false;
    }
  }

  const title =
    status.kind === "success" ? tSocial("verifiedTitle") : tInactive("title");
  // Focus the heading on status changes; leave idle alone so PinInput autofocus wins.
  const titleFocusKey =
    status.kind === "idle" || status.kind === "verifying" ? null : status.kind;

  return (
    <AuthShell title={title} titleFocusKey={titleFocusKey}>
      <Stack gap="md" data-testid="verify-your-email">
        {status.kind !== "success" ? (
          <>
            <Text size="sm" c="dimmed" role="status" aria-live="polite">
              {tInactive("body")}
            </Text>
            <Text size="sm" data-testid="verify-sent-to">
              {tCode("sentTo", { email })}
            </Text>
            <Anchor
              href={changeEmailHref()}
              size="sm"
              className={classes["change-email"]}
              data-testid="verify-change-email"
            >
              {tInactive("changeEmail")}
            </Anchor>
            <CodeInput
              key={pinKey}
              value={code}
              onChange={(value) => {
                setCode(value);
                if (
                  status.kind === "wrong" ||
                  status.kind === "network_error"
                ) {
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
              resendLabel={tCode("resend")}
              resendingLabel={tCode("resend")}
              digitLabelTemplate={tCode("digitLabel", {
                n: "{n}",
                total: "{total}",
              })}
              cooldownSeconds={cooldownSeconds}
              disabled={pinDisabled}
              autoFocus={status.kind === "idle"}
              showResend={status.kind !== "locked"}
            />
            {status.kind === "verifying" ? (
              <Text
                size="sm"
                role="status"
                aria-live="polite"
                data-testid="verify-verifying"
              >
                {tCode("verifying")}
              </Text>
            ) : null}
            <Button
              type="button"
              onClick={() => {
                void verify(code);
              }}
              loading={status.kind === "verifying"}
              disabled={code.length !== 6 || pinDisabled}
              className={classes.action}
              data-testid="verify-submit"
            >
              {status.kind === "verifying"
                ? tCode("verifying")
                : tInactive("enterCode")}
            </Button>
          </>
        ) : (
          <Text
            size="sm"
            role="status"
            aria-live="polite"
            data-testid="verify-success"
          >
            {tSocial("verifiedTitle")}
          </Text>
        )}

        <MemberActionsBar
          user={
            status.kind === "success"
              ? status.session.user
              : (session?.user ?? null)
          }
        />
      </Stack>
    </AuthShell>
  );
}
