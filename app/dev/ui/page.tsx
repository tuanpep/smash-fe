"use client";

import { Button, Container, Stack, Title } from "@mantine/core";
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

export default function DevUIPage() {
  const [sheetOpened, setSheetOpened] = useState(false);
  const [level, setLevel] = useState<LevelId | null>("tb");
  const [code, setCode] = useState("");
  const [humanState, setHumanState] = useState<HumanCheckState>("idle");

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

        <Stack gap="sm">
          <Title order={3}>Code Input</Title>
          <CodeInput
            value={code}
            onChange={setCode}
            onResend={() => console.log("Resend")}
            resendLabel="Resend code"
            resendingLabel="Code sent"
            ariaLabel="Verification code digit"
            resendCooldownSeconds={60}
          />
        </Stack>

        <Stack gap="sm">
          <Title order={3}>Human Check</Title>
          <HumanCheck
            state={humanState}
            required={true}
            statusText="Please verify you are human"
            retryLabel="Retry verification"
            signInText="Or sign in to join"
            signInHref="/auth/signin"
          />
          <Button
            onClick={() => setHumanState("checking")}
            className={classes.button}
          >
            Simulate checking
          </Button>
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
            onClick={() => setSheetOpened(true)}
            className={classes.button}
          >
            Open Bottom Sheet
          </Button>
          <BottomSheet
            opened={sheetOpened}
            onClose={() => setSheetOpened(false)}
            title="Example Sheet"
          >
            <Stack gap="md">
              <p>This is a bottom sheet on mobile, modal on desktop.</p>
              <Button onClick={() => setSheetOpened(false)}>Close</Button>
            </Stack>
          </BottomSheet>
        </Stack>
      </Stack>
    </Container>
  );
}
