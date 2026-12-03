"use client";

import { Button, Text } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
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
  const tStatus = useTranslations("Prompt.status");
  const openerRef = useRef<HTMLButtonElement>(null);
  const inFlightRef = useRef(false);
  const controller = useMemo(() => createHostFlowController(client), [client]);
  const [state, setState] = useState<HostFlowState>({ status: "idle" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  function focusOpener() {
    // Wait past BottomSheet exit so Mantine's focus trap has released.
    window.setTimeout(() => {
      openerRef.current?.focus();
    }, 120);
  }

  async function requestCreate() {
    if (inFlightRef.current) {
      return;
    }
    inFlightRef.current = true;
    setStatusMessage(null);
    setError(null);
    try {
      const next = await controller.requestCreate();
      setState(next);
      if (next.status === "continue") {
        setStatusMessage(tStatus("continueCreate"));
        onContinue?.();
        focusOpener();
      }
    } catch {
      setStatusMessage(t("error"));
    } finally {
      inFlightRef.current = false;
    }
  }

  return (
    <>
      <Button
        ref={openerRef}
        data-testid="prompt-host-trigger"
        leftSection={<IconPlus size={16} stroke={2} />}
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
          void controller
            .dismissSheet()
            .then((next) => {
              setState(next);
              setError(null);
              setStatusMessage(tStatus("returnedToFeed"));
              focusOpener();
              onReturnToFeed?.();
            })
            .catch(() => {
              setError(t("error"));
            });
        }}
        saving={saving}
        error={error}
        onContinue={() => {
          if (inFlightRef.current) {
            return;
          }
          inFlightRef.current = true;
          setSaving(true);
          setError(null);
          void controller
            .continueAsHost()
            .then((next) => {
              setState(next);
              setStatusMessage(tStatus("continueCreate"));
              onContinue?.();
              focusOpener();
            })
            .catch(() => {
              setError(t("error"));
            })
            .finally(() => {
              inFlightRef.current = false;
              setSaving(false);
            });
        }}
        onNotNow={() => {
          void controller
            .notNow()
            .then((next) => {
              setState(next);
              setError(null);
              setStatusMessage(tStatus("returnedToFeed"));
              focusOpener();
              onReturnToFeed?.();
            })
            .catch(() => {
              setError(t("error"));
            });
        }}
      />
    </>
  );
}
