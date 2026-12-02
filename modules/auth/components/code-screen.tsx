"use client";

import { Anchor, Button, Stack, Text } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { CodeInput } from "@/modules/ui/components/inputs/code-input";

import { useAuthClient } from "../auth-client-context";
import { formatRetryTime } from "../lib/format-retry-time";

import { AuthShell } from "./auth-shell";
import { SocialButtons } from "./social-buttons";
import classes from "./code-screen.module.css";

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
}: {
  email: string;
  initialCooldownSeconds: number;
}) {
  const t = useTranslations("Auth.code");
  const tCommon = useTranslations("Common");
  const client = useAuthClient();
  const router = useRouter();

  const [code, setCode] = useState("");
  const [pinKey, setPinKey] = useState(0);
  const [status, setStatus] = useState<CodeStatus>({ kind: "idle" });
  const [cooldownSeconds, setCooldownSeconds] = useState(
    Math.max(0, initialCooldownSeconds),
  );
  const [resentFlash, setResentFlash] = useState(false);
  const verifyingRef = useRef(false);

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

  async function verify(nextCode: string) {
    if (verifyingRef.current || nextCode.length !== 6) return;
    verifyingRef.current = true;
    setStatus({ kind: "verifying" });
    try {
      const result = await client.verifyCode({ email, code: nextCode });
      if (result.ok) {
        setStatus({ kind: "success" });
        return;
      }
      if (result.error === "wrong") {
        setCode("");
        setPinKey((key) => key + 1);
        setStatus({ kind: "wrong", attemptsLeft: result.attemptsLeft });
        return;
      }
      if (result.error === "expired") {
        setStatus({ kind: "expired" });
        return;
      }
      if (result.error === "locked") {
        setStatus({
          kind: "locked",
          retryAfterSeconds: result.retryAfterSeconds,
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
    if (cooldownSeconds > 0 || status.kind === "verifying") return;
    setResentFlash(false);
    try {
      const result = await client.resendCode({ email });
      if (!result.ok) {
        if (result.error === "resend_limited") {
          setStatus({
            kind: "resend_limited",
            retryAfterSeconds: result.retryAfterSeconds,
          });
          return;
        }
        setStatus({ kind: "network_error" });
        return;
      }
      setCooldownSeconds(result.resendCooldownSeconds);
      setCode("");
      setPinKey((key) => key + 1);
      setStatus({ kind: "idle" });
      setResentFlash(true);
    } catch {
      setStatus({ kind: "network_error" });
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
            onClick={() => router.push("/auth")}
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
            resendCooldownLabel={(seconds) => t("resendIn", { seconds })}
            cooldownSeconds={cooldownSeconds}
            disabled={pinDisabled}
            autoFocus
            groupLabel={t("groupLabel")}
            showResend={!terminal || status.kind === "expired"}
          />
        </div>

        {resentFlash && status.kind === "idle" && (
          <Text size="sm" c="teal" data-testid="auth-code-resent">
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
                  <Anchor href={client.getGoogleAuthUrl()}>{chunks}</Anchor>
                ),
                facebook: (chunks) => (
                  <Anchor href={client.getFacebookAuthUrl()}>{chunks}</Anchor>
                ),
              })}
            </Text>
            <SocialButtons />
            <Anchor
              href="/auth"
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
