"use client";

import {
  Anchor,
  Button,
  Checkbox,
  Stack,
  Stepper,
  Text,
  TextInput,
} from "@mantine/core";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect, useReducer, useState } from "react";

import { initialsFromDisplayName } from "@/lib/display-name";
import { normalizeEmail, validateEmail } from "@/lib/email";
import { formatRetryTime } from "@/lib/format-retry-time";
import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";
import { CodeInput } from "@/modules/ui/components/inputs/code-input";
import {
  HumanCheck,
  type HumanCheckState,
} from "@/modules/ui/components/inputs/human-check";

import { cancelTiming } from "../lib/email-access";
import {
  guestCodeResult,
  reduceGuestJoin,
  type GuestJoinState,
} from "../lib/guest-join";
import type { SmashMatch } from "../lib/types";
import { isMatchFull } from "../lib/types";
import { useMatchClient } from "../match-client-context";

export function GuestJoinSheet({
  match,
  opened,
  onClose,
}: {
  match: SmashMatch;
  opened: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("Guest.sheet");
  const tConsent = useTranslations("Guest.consent");
  const tHold = useTranslations("Guest.hold");
  const tCaptcha = useTranslations("Guest.captcha");
  const tSuccess = useTranslations("Guest.success");
  const tCancel = useTranslations("Guest.cancel");
  const tUpgrade = useTranslations("Guest.upgrade");
  const tCode = useTranslations("Auth.code");
  const client = useMatchClient();
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(reduceGuestJoin, {
    status: "form",
  } satisfies GuestJoinState);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [human, setHuman] = useState<HumanCheckState>("idle");
  const [humanError, setHumanError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelAt, setCancelAt] = useState<number | null>(null);

  useEffect(() => {
    if (state.status !== "code") {
      return;
    }
    const timer = window.setInterval(() => {
      const next = Date.now();
      setNow(next);
      dispatch({ type: "tick", now: next });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.status]);

  function resetFormErrors() {
    setNameError(null);
    setEmailError(null);
    setConsentError(null);
    setHumanError(null);
  }

  function handleClose() {
    setConfirmCancel(false);
    setCancelAt(null);
    dispatch({ type: "close" });
    onClose();
  }

  function submitForm() {
    resetFormErrors();
    const trimmed = name.trim();
    let invalid = false;
    if (!trimmed) {
      setNameError(t("nameRequired"));
      invalid = true;
    }
    const emailCheck = validateEmail(email);
    if (emailCheck === "required") {
      setEmailError(t("emailRequired"));
      invalid = true;
    } else if (emailCheck === "invalid") {
      setEmailError(t("emailInvalid"));
      invalid = true;
    }
    if (!consent) {
      setConsentError(tConsent("required"));
      invalid = true;
    }
    if (human !== "passed") {
      setHumanError(tCaptcha("required"));
      invalid = true;
    }
    if (invalid || emailCheck !== "ok") {
      return;
    }
    const current = Date.now();
    setNow(current);
    dispatch({
      type: "start_hold",
      name: trimmed,
      email: normalizeEmail(email),
      now: current,
      full: isMatchFull(match),
    });
    setCode("");
    setCodeError(null);
  }

  async function submitCode(value: string) {
    if (state.status !== "code") {
      return;
    }
    const current = Date.now();
    if (guestCodeResult(value) === "wrong") {
      dispatch({ type: "wrong_code", now: current });
      setCodeError(
        tCode("wrong", { count: Math.max(0, state.attemptsLeft - 1) }),
      );
      return;
    }
    const result = await client.addGuest(match.id, {
      id: `guest-${normalizeEmail(email)}`,
      displayName: state.name,
      initials: initialsFromDisplayName(state.name),
      level: null,
      isGuest: true,
      isYou: false,
      email: state.email,
      verified: true,
      outsideRange: false,
    });
    if (result !== "ok") {
      dispatch({
        type: "start_hold",
        name: state.name,
        email: state.email,
        now: current,
        full: true,
      });
      return;
    }
    dispatch({ type: "correct_code", now: current });
    await queryClient.invalidateQueries({ queryKey: ["match", match.id] });
    await queryClient.invalidateQueries({ queryKey: ["matches"] });
  }

  async function confirmCancelJoin(at: number) {
    if (state.status !== "joined") {
      return;
    }
    const timing = cancelTiming(Date.parse(match.startsAt), at);
    if (timing === "started") {
      setConfirmCancel(true);
      return;
    }
    await client.removeGuest(match.id, state.email);
    dispatch({ type: "cancel", late: timing === "late" });
    setConfirmCancel(false);
    await queryClient.invalidateQueries({ queryKey: ["match", match.id] });
  }

  const remaining =
    state.status === "code"
      ? Math.max(0, Math.ceil((state.expiresAt - now) / 1000))
      : 0;

  return (
    <BottomSheet
      opened={opened && state.status !== "closed"}
      onClose={handleClose}
      title={
        state.status === "code"
          ? t("codeTitle")
          : state.status === "joined"
            ? tSuccess("joinedTitle")
            : state.status === "expired"
              ? tHold("expiredTitle")
              : state.status === "full"
                ? tHold("fullTitle")
                : state.status === "cancelled"
                  ? tCancel("doneTitle")
                  : state.status === "attempts_out"
                    ? tHold("expiredTitle")
                    : t("title")
      }
      closeLabel={t("closeSr")}
      data-testid="guest-join-sheet"
    >
      <Stack gap="md">
        {(state.status === "form" ||
          state.status === "code" ||
          state.status === "joined") && (
          <Stepper
            active={
              state.status === "form" ? 0 : state.status === "code" ? 1 : 2
            }
            size="sm"
            allowNextStepsSelect={false}
          >
            <Stepper.Step label={t("title")} />
            <Stepper.Step label={t("codeTitle")} />
            <Stepper.Step label={tSuccess("joinedTitle")} />
          </Stepper>
        )}

        {state.status === "form" && (
          <>
            <TextInput
              label={t("nameLabel")}
              placeholder={t("namePlaceholder")}
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
              error={nameError ?? undefined}
              data-testid="guest-name"
            />
            <TextInput
              label={t("emailLabel")}
              placeholder={t("emailPlaceholder")}
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
              error={emailError ?? undefined}
              data-testid="guest-email"
            />
            <Checkbox
              checked={consent}
              onChange={(event) => setConsent(event.currentTarget.checked)}
              error={consentError ?? undefined}
              data-testid="guest-consent"
              label={tConsent.rich("label", {
                privacy: (chunks) => (
                  <Anchor href="/privacy" size="sm">
                    {chunks}
                  </Anchor>
                ),
              })}
            />
            <HumanCheck
              state={human}
              required={human !== "passed"}
              statusText={tCaptcha(human)}
              retryLabel={tCaptcha("retry")}
              signInText={tCaptcha("alternative")}
              signInHref="/auth"
              error={humanError ?? undefined}
              onRetry={() => {
                setHuman("idle");
                setHumanError(null);
              }}
              renderWidget={(current) => (
                <Button
                  variant="default"
                  data-testid="guest-human"
                  disabled={current === "checking" || current === "passed"}
                  onClick={() => {
                    setHuman("checking");
                    window.setTimeout(() => setHuman("passed"), 300);
                  }}
                >
                  {tCaptcha(current)}
                </Button>
              )}
            />
            <Text size="sm" c="dimmed">
              {tHold("formNote", { minutes: 10 })}
            </Text>
            <Button data-testid="guest-submit" onClick={submitForm}>
              {t("submitJoin")}
            </Button>
            <Text size="sm">
              {t.rich("hasAccount", {
                signin: (chunks) => (
                  <Anchor href="/auth" size="sm">
                    {chunks}
                  </Anchor>
                ),
              })}
            </Text>
          </>
        )}

        {state.status === "code" && (
          <>
            <Text size="sm">{t("codeSentTo", { email: state.email })}</Text>
            <Text role="status" size="sm">
              {tHold("banner", { time: formatRetryTime(remaining) })}
            </Text>
            <Text size="sm" c="dimmed">
              {tHold("note")}
            </Text>
            <CodeInput
              value={code}
              onChange={setCode}
              error={codeError ?? undefined}
              digitLabelTemplate={tCode("digitLabel")}
              resendLabel={tCode("resend")}
              resendingLabel={tCode("resend")}
              showResend={false}
            />
            <Button
              data-testid="guest-verify"
              disabled={code.length !== 6}
              onClick={() => {
                void submitCode(code);
              }}
            >
              {t("codeSubmitJoin")}
            </Button>
            <Button
              variant="subtle"
              onClick={() => dispatch({ type: "change_email" })}
            >
              {t("changeEmail")}
            </Button>
          </>
        )}

        {state.status === "joined" && !confirmCancel && (
          <>
            <Text size="sm">
              {tSuccess("contactLine", { email: state.email })}
            </Text>
            <Text size="sm" c="dimmed">
              {tSuccess("deviceNote")}
            </Text>
            <Button
              component="a"
              href={`/matches/${match.id}`}
              variant="default"
            >
              {tSuccess("viewMatch")}
            </Button>
            <Button
              variant="subtle"
              color="red"
              data-testid="guest-cancel"
              onClick={() => {
                setCancelAt(Date.now());
                setConfirmCancel(true);
              }}
            >
              {tSuccess("cancelJoin")}
            </Button>
            <Stack gap={4}>
              <Text fw={600}>{tUpgrade("title")}</Text>
              <Text size="sm">{tUpgrade("body")}</Text>
              <Anchor href="/auth">{tUpgrade("cta")}</Anchor>
            </Stack>
          </>
        )}

        {state.status === "joined" && confirmCancel && cancelAt != null && (
          <CancelPrompt
            match={match}
            now={cancelAt}
            onKeep={() => setConfirmCancel(false)}
            onConfirm={() => {
              void confirmCancelJoin(cancelAt);
            }}
          />
        )}

        {state.status === "expired" && (
          <>
            <Text size="sm">{tHold("expiredBody")}</Text>
            <Button onClick={() => dispatch({ type: "rejoin" })}>
              {tHold("rejoin")}
            </Button>
          </>
        )}

        {state.status === "full" && (
          <>
            <Text size="sm">{t("raceFull")}</Text>
            <Text size="sm" c="dimmed">
              {tHold("fullBody")}
            </Text>
            <Button component="a" href="/">
              {t("raceFullCta")}
            </Button>
          </>
        )}

        {state.status === "attempts_out" && (
          <>
            <Text size="sm">{tHold("attemptsOut")}</Text>
            <Button component="a" href="/">
              {t("raceFullCta")}
            </Button>
          </>
        )}

        {state.status === "cancelled" && (
          <>
            <Text size="sm">
              {state.late ? tCancel("doneLateBody") : tCancel("doneBody")}
            </Text>
            <Button component="a" href="/">
              {tCancel("browse")}
            </Button>
          </>
        )}
      </Stack>
    </BottomSheet>
  );
}

function CancelPrompt({
  match,
  now,
  onKeep,
  onConfirm,
}: {
  match: SmashMatch;
  now: number;
  onKeep: () => void;
  onConfirm: () => void;
}) {
  const tCancel = useTranslations("Guest.cancel");
  const timing = cancelTiming(Date.parse(match.startsAt), now);

  if (timing === "started") {
    return (
      <Stack gap="sm">
        <Text fw={600}>{tCancel("startedTitle")}</Text>
        <Text size="sm">{tCancel("startedBody")}</Text>
        <Button variant="default" onClick={onKeep}>
          {tCancel("keep")}
        </Button>
      </Stack>
    );
  }

  return (
    <Stack gap="sm">
      <Text fw={600}>{tCancel("title")}</Text>
      <Text size="sm">{tCancel("body")}</Text>
      {timing === "late" && (
        <Text size="sm">{tCancel("lateWarn", { hours: 2 })}</Text>
      )}
      <Button
        data-testid="guest-cancel-confirm"
        color="red"
        onClick={onConfirm}
      >
        {tCancel("confirm")}
      </Button>
      <Button variant="default" onClick={onKeep}>
        {tCancel("keep")}
      </Button>
    </Stack>
  );
}
