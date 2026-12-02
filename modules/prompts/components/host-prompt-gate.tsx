"use client";

import { Button, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";

import { createHostFlowController, type HostFlowState } from "../lib/host-flow";
import { usePromptsClient } from "../prompts-client-context";

import { HostSheet } from "./host-sheet";

export type HostPromptGateProps = {
  createLabel: string;
  onContinue?: () => void;
  onReturnToFeed?: () => void;
};

export function HostPromptGate({
  createLabel,
  onContinue,
  onReturnToFeed,
}: HostPromptGateProps) {
  const client = usePromptsClient();
  const t = useTranslations("Prompt.host");
  const openerRef = useRef<HTMLButtonElement>(null);
  const controller = useMemo(() => createHostFlowController(client), [client]);
  const [state, setState] = useState<HostFlowState>({ status: "idle" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  function focusOpener() {
    openerRef.current?.focus();
  }

  async function requestCreate() {
    setStatusMessage(null);
    const next = await controller.requestCreate();
    setState(next);
    if (next.status === "continue") {
      setStatusMessage("Continue to create match");
      onContinue?.();
      focusOpener();
    }
  }

  return (
    <>
      <Button
        ref={openerRef}
        data-testid="prompt-host-trigger"
        fullWidth
        loading={state.status === "checking" || saving}
        onClick={() => {
          void requestCreate();
        }}
        styles={{
          root: { minHeight: "var(--smash-control-height-touch)" },
        }}
      >
        {createLabel}
      </Button>
      <Text
        component="div"
        size="sm"
        role="status"
        aria-live="polite"
        data-testid="prompt-host-trigger-status"
      >
        {statusMessage}
      </Text>

      <HostSheet
        opened={state.status === "sheet"}
        onClose={() => {
          void controller.dismissSheet().then((next) => {
            setState(next);
            setStatusMessage("Returned to feed");
            focusOpener();
            onReturnToFeed?.();
          });
        }}
        saving={saving}
        error={error}
        onContinue={() => {
          setSaving(true);
          setError(null);
          void controller
            .continueAsHost()
            .then((next) => {
              setState(next);
              setStatusMessage("Continue to create match");
              onContinue?.();
              focusOpener();
            })
            .catch(() => {
              setError(t("error"));
            })
            .finally(() => {
              setSaving(false);
            });
        }}
        onNotNow={() => {
          void controller.notNow().then((next) => {
            setState(next);
            setStatusMessage("Returned to feed");
            focusOpener();
            onReturnToFeed?.();
          });
        }}
      />
    </>
  );
}
