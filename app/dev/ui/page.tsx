"use client";

import { Button, Group, Stack, Title, Container } from "@mantine/core";
import { notFound } from "next/navigation";
import { useState } from "react";

import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";
import { LevelBadge } from "@/modules/ui/components/display/level-badge";
import { LevelPicker } from "@/modules/ui/components/inputs/level-picker";
import { CodeInput } from "@/modules/ui/components/inputs/code-input";
import { HumanCheck } from "@/modules/ui/components/inputs/human-check";
import { ProfileCompletenessCard } from "@/modules/ui/components/display/profile-completeness-card";
import type { LevelId } from "@/modules/ui/theme/smash-tokens";
import type { HumanCheckState } from "@/modules/ui/components/inputs/human-check";
import classes from "./page.module.css";

const humanStatusText: Record<HumanCheckState, string> = {
  idle: "Please verify you are human",
  checking: "Checking…",
  passed: "Verification passed",
  failed: "Human check failed — try again",
  expired: "Human check expired — try again",
  unavailable: "Verification unavailable",
};

export default function DevUIPage() {
  const [sheetOpened, setSheetOpened] = useState(false);
  const [level, setLevel] = useState<LevelId | null>("tb");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | undefined>();
  const [humanState, setHumanState] = useState<HumanCheckState>("idle");
  const [humanRequired, setHumanRequired] = useState(false);
  const [humanError, setHumanError] = useState<string | undefined>();

  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const levelLabels: Record<LevelId, string> = {
    newbie: "Newbie",
    y: "Y",
    tby: "TBY",
    tbMinus: "TB-",
    tb: "TB",
    tbPlus: "TB+",
    k: "K",
    kPlus: "K+",
    pro: "Pro",
  };

  const setHuman = (
    state: HumanCheckState,
    options?: { required?: boolean; error?: string },
  ) => {
    setHumanState(state);
    setHumanRequired(options?.required ?? false);
    setHumanError(options?.error);
  };

  return (
    <Container size="sm" py="xl">
      <Stack gap="xl">
        <Title order={2}>Shared UI Components</Title>

        <Stack gap="sm">
          <Title order={3}>Level Badges</Title>
          <Stack gap="xs">
            <LevelBadge
              level="newbie"
              label="Newbie"
              data-testid="level-badge-newbie"
            />
            <LevelBadge level="y" label="Y" data-testid="level-badge-y" />
            <LevelBadge level="tby" label="TBY" data-testid="level-badge-tby" />
            <LevelBadge
              level="tbMinus"
              label="TB-"
              data-testid="level-badge-tbMinus"
            />
            <LevelBadge level="tb" label="TB" data-testid="level-badge-tb" />
            <LevelBadge
              level="tbPlus"
              label="TB+"
              data-testid="level-badge-tbPlus"
            />
            <LevelBadge level="k" label="K" data-testid="level-badge-k" />
            <LevelBadge
              level="kPlus"
              label="K+"
              data-testid="level-badge-kPlus"
            />
            <LevelBadge level="pro" label="Pro" data-testid="level-badge-pro" />
          </Stack>
        </Stack>

        <Stack gap="sm">
          <Title order={3}>Level Picker</Title>
          <LevelPicker value={level} onChange={setLevel} labels={levelLabels} />
        </Stack>

        <Stack gap="sm" data-testid="code-input-section">
          <Title order={3}>Code Input</Title>
          <CodeInput
            value={code}
            onChange={setCode}
            error={codeError}
            onResend={() => console.log("Resend")}
            resendLabel="Resend code"
            resendingLabel="Code sent"
            digitLabelTemplate="digit {n} of {total}"
            resendCooldownSeconds={60}
          />
          <Group gap="xs">
            <Button
              variant="outline"
              className={classes.button}
              data-testid="code-input-show-error"
              onClick={() => setCodeError("Invalid verification code")}
            >
              Show code error
            </Button>
            <Button
              variant="outline"
              className={classes.button}
              data-testid="code-input-clear-error"
              onClick={() => setCodeError(undefined)}
            >
              Clear code error
            </Button>
          </Group>
        </Stack>

        <Stack gap="sm" data-testid="human-check-section">
          <Title order={3}>Human Check</Title>
          <HumanCheck
            state={humanState}
            required={humanRequired}
            statusText={humanStatusText[humanState]}
            error={humanError}
            onRetry={() => setHuman("idle")}
            retryLabel="Retry verification"
            signInText="Or sign in to join"
            signInHref="/auth/signin"
          />
          <Group gap="xs">
            <Button
              variant="outline"
              className={classes.button}
              data-testid="human-check-idle"
              onClick={() => setHuman("idle")}
            >
              Idle
            </Button>
            <Button
              variant="outline"
              className={classes.button}
              data-testid="human-check-checking"
              onClick={() => setHuman("checking")}
            >
              Checking
            </Button>
            <Button
              variant="outline"
              className={classes.button}
              data-testid="human-check-passed"
              onClick={() => setHuman("passed")}
            >
              Passed
            </Button>
            <Button
              variant="outline"
              className={classes.button}
              data-testid="human-check-failed"
              onClick={() =>
                setHuman("failed", { error: "Verification failed" })
              }
            >
              Failed
            </Button>
            <Button
              variant="outline"
              className={classes.button}
              data-testid="human-check-expired"
              onClick={() =>
                setHuman("expired", { error: "Verification expired" })
              }
            >
              Expired
            </Button>
            <Button
              variant="outline"
              className={classes.button}
              data-testid="human-check-required"
              onClick={() => setHuman("idle", { required: true })}
            >
              Required
            </Button>
          </Group>
        </Stack>

        <Stack gap="sm">
          <Title order={3}>Profile Completeness Card</Title>
          <ProfileCompletenessCard
            value={65}
            title="Complete your profile"
            description="Add more information to your profile"
            ariaLabel="Profile completion progress"
            onDismiss={() => console.log("Dismissed")}
            dismissAriaLabel="Dismiss"
          />
        </Stack>

        <Stack gap="sm">
          <Title order={3}>Bottom Sheet</Title>
          <Button
            variant="outline"
            className={classes.button}
            onClick={() => setSheetOpened(true)}
            data-testid="open-bottom-sheet"
          >
            Open Bottom Sheet
          </Button>
          <BottomSheet
            opened={sheetOpened}
            onClose={() => setSheetOpened(false)}
            title="Example Sheet"
            closeLabel="Close"
          >
            <Stack gap="md">
              <p>This is a bottom sheet on mobile, modal on desktop.</p>
              <Button
                variant="outline"
                className={classes.button}
                data-testid="bottom-sheet-close"
                onClick={() => setSheetOpened(false)}
              >
                Close
              </Button>
            </Stack>
          </BottomSheet>
        </Stack>
      </Stack>
    </Container>
  );
}
