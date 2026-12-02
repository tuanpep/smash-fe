"use client";

import { Button, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";

import type { LevelId } from "@/modules/ui/theme/smash-tokens";

import type { JoinErrorCode } from "../client";
import { createJoinFlowController, type JoinFlowState } from "../lib/join-flow";
import type { LevelFlag } from "../lib/requirements";
import { usePromptsClient } from "../prompts-client-context";

import { LevelSheet } from "./level-sheet";
import { MismatchSheet } from "./mismatch-sheet";

export type JoinPromptGateProps = {
  matchId: string;
  joinLabel: string;
  triggerTestId?: string;
  onJoined?: (state: Extract<JoinFlowState, { status: "joined" }>) => void;
  onNavigateFeed?: () => void;
};

function isJoinErrorCode(value: string): value is JoinErrorCode {
  return (
    value === "match_full" ||
    value === "already_joined" ||
    value === "network_error"
  );
}

export function JoinPromptGate({
  matchId,
  joinLabel,
  triggerTestId = "prompt-join-trigger",
  onJoined,
  onNavigateFeed,
}: JoinPromptGateProps) {
  const client = usePromptsClient();
  const tLevel = useTranslations("Prompt.level");
  const tStatus = useTranslations("Prompt.status");
  const tFlag = useTranslations("Prompt.levelFlag");
  const tErrors = useTranslations("Prompt.errors");
  const openerRef = useRef<HTMLButtonElement>(null);
  const inFlightRef = useRef(false);
  const lastSheetRef = useRef<Extract<
    JoinFlowState,
    { status: "sheet" }
  > | null>(null);
  const controller = useMemo(() => createJoinFlowController(client), [client]);
  const [state, setState] = useState<JoinFlowState>({ status: "idle" });
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusIsError, setStatusIsError] = useState(false);

  function focusOpener() {
    // Wait past BottomSheet exit so Mantine's focus trap has released.
    window.setTimeout(() => {
      openerRef.current?.focus();
    }, 120);
  }

  function joinedMessage(flag: LevelFlag): string {
    if (flag === "none") {
      return tStatus("joined");
    }
    return tStatus("joinedWithFlag", { flag: tFlag(flag) });
  }

  function setLiveError(code: JoinErrorCode | string) {
    const resolved = isJoinErrorCode(code) ? code : "network_error";
    setStatusIsError(true);
    setStatusMessage(tErrors(resolved));
  }

  function setLiveStatus(message: string) {
    setStatusIsError(false);
    setStatusMessage(message);
  }

  function applyState(result: JoinFlowState) {
    if (result.status === "sheet") {
      lastSheetRef.current = result;
      setState(result);
      return;
    }

    if (result.status === "error") {
      setLiveError(result.error);
      if (lastSheetRef.current) {
        setState(lastSheetRef.current);
      } else {
        setState({ status: "idle" });
      }
      return;
    }

    setState(result);
    if (result.status === "joined") {
      lastSheetRef.current = null;
      setLiveStatus(joinedMessage(result.levelFlag));
      onJoined?.(result);
      focusOpener();
    }
    if (result.status === "navigating" && result.to === "feed") {
      lastSheetRef.current = null;
      setLiveStatus(tStatus("returnedToFeed"));
      onNavigateFeed?.();
      focusOpener();
    }
    if (result.status === "idle") {
      focusOpener();
    }
  }

  async function run(next: Promise<JoinFlowState>) {
    try {
      const result = await next;
      applyState(result);
      return result;
    } catch {
      setLiveError("network_error");
      if (lastSheetRef.current) {
        setState(lastSheetRef.current);
      } else {
        setState({ status: "idle" });
      }
      return controller.getState();
    }
  }

  async function startJoin() {
    if (inFlightRef.current) {
      return;
    }
    inFlightRef.current = true;
    setBusy(true);
    setStatusMessage(null);
    setStatusIsError(false);
    setSaveError(null);
    try {
      await run(controller.requestJoin(matchId));
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  }

  async function runJoinAction(action: () => Promise<JoinFlowState>) {
    if (inFlightRef.current) {
      return;
    }
    inFlightRef.current = true;
    setSaving(true);
    setSaveError(null);
    try {
      await run(action());
    } finally {
      inFlightRef.current = false;
      setSaving(false);
    }
  }

  const levelOpen = state.status === "sheet" && state.sheet === "level";
  const mismatchOpen = state.status === "sheet" && state.sheet === "mismatch";

  return (
    <>
      <Button
        ref={openerRef}
        data-testid={triggerTestId}
        fullWidth
        loading={busy || state.status === "checking" || saving}
        onClick={() => {
          void startJoin();
        }}
        styles={{
          root: { minHeight: "var(--smash-control-height-touch)" },
        }}
      >
        {joinLabel}
      </Button>
      <Text
        component="div"
        size="sm"
        role="status"
        aria-live="polite"
        c={statusIsError ? "var(--mantine-color-error)" : undefined}
        data-testid={`${triggerTestId}-status`}
      >
        {statusMessage}
      </Text>

      <LevelSheet
        opened={levelOpen}
        onClose={() => {
          lastSheetRef.current = null;
          setState(controller.dismissSheet());
          focusOpener();
        }}
        saving={saving}
        error={saveError}
        onSaveAndJoin={(level: LevelId) => {
          void runJoinAction(async () => {
            try {
              return await controller.saveAndJoin(level);
            } catch {
              setSaveError(tLevel("saveError"));
              throw new Error("save_failed");
            }
          });
        }}
        onSkipAndJoin={() => {
          void runJoinAction(() => controller.skipAndJoin());
        }}
      />

      <MismatchSheet
        opened={mismatchOpen}
        onClose={() => {
          lastSheetRef.current = null;
          setState(controller.dismissSheet());
          focusOpener();
        }}
        mine={mismatchOpen ? state.mine : "tb"}
        range={mismatchOpen ? state.range : ["tb", "tb"]}
        joining={saving}
        onJoinAnyway={() => {
          void runJoinAction(() => controller.joinAnyway());
        }}
        onChangeLevel={() => {
          setState(controller.changeLevel());
        }}
        onBrowseOtherMatches={() => {
          lastSheetRef.current = null;
          setState(controller.browseOtherMatches());
          setLiveStatus(tStatus("returnedToFeed"));
          onNavigateFeed?.();
          focusOpener();
        }}
      />
    </>
  );
}
