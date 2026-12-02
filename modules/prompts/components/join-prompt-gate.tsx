"use client";

import { Button, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";

import type { LevelId } from "@/modules/ui/theme/smash-tokens";

import { createJoinFlowController, type JoinFlowState } from "../lib/join-flow";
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

export function JoinPromptGate({
  matchId,
  joinLabel,
  triggerTestId = "prompt-join-trigger",
  onJoined,
  onNavigateFeed,
}: JoinPromptGateProps) {
  const client = usePromptsClient();
  const tLevel = useTranslations("Prompt.level");
  const openerRef = useRef<HTMLButtonElement>(null);
  const controller = useMemo(() => createJoinFlowController(client), [client]);
  const [state, setState] = useState<JoinFlowState>({ status: "idle" });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  function focusOpener() {
    openerRef.current?.focus();
  }

  async function run(next: Promise<JoinFlowState>) {
    const result = await next;
    setState(result);
    if (result.status === "joined") {
      setStatusMessage(`Joined (${result.levelFlag})`);
      onJoined?.(result);
      focusOpener();
    }
    if (result.status === "navigating" && result.to === "feed") {
      setStatusMessage("Returned to feed");
      onNavigateFeed?.();
      focusOpener();
    }
    if (result.status === "idle") {
      focusOpener();
    }
    return result;
  }

  const levelOpen = state.status === "sheet" && state.sheet === "level";
  const mismatchOpen = state.status === "sheet" && state.sheet === "mismatch";

  return (
    <>
      <Button
        ref={openerRef}
        data-testid={triggerTestId}
        fullWidth
        loading={state.status === "checking" || saving}
        onClick={() => {
          setStatusMessage(null);
          void run(controller.requestJoin(matchId));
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
        data-testid={`${triggerTestId}-status`}
      >
        {statusMessage}
      </Text>

      <LevelSheet
        opened={levelOpen}
        onClose={() => {
          setState(controller.dismissSheet());
          focusOpener();
        }}
        saving={saving}
        error={saveError}
        onSaveAndJoin={(level: LevelId) => {
          setSaving(true);
          setSaveError(null);
          void run(controller.saveAndJoin(level))
            .catch(() => {
              setSaveError(tLevel("saveError"));
            })
            .finally(() => {
              setSaving(false);
            });
        }}
        onSkipAndJoin={() => {
          setSaving(true);
          void run(controller.skipAndJoin()).finally(() => {
            setSaving(false);
          });
        }}
      />

      <MismatchSheet
        opened={mismatchOpen}
        onClose={() => {
          setState(controller.dismissSheet());
          focusOpener();
        }}
        mine={mismatchOpen ? state.mine : "tb"}
        range={mismatchOpen ? state.range : ["tb", "tb"]}
        joining={saving}
        onJoinAnyway={() => {
          setSaving(true);
          void run(controller.joinAnyway()).finally(() => {
            setSaving(false);
          });
        }}
        onChangeLevel={() => {
          setState(controller.changeLevel());
        }}
        onBrowseOtherMatches={() => {
          setState(controller.browseOtherMatches());
          setStatusMessage("Returned to feed");
          onNavigateFeed?.();
          focusOpener();
        }}
      />
    </>
  );
}
