"use client";

import { Anchor, Box, Button, Group, Stack, Text } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import type { ReactNode } from "react";

export type HumanCheckState =
  "idle" | "checking" | "passed" | "failed" | "expired" | "unavailable";

export interface HumanCheckProps {
  state: HumanCheckState;
  required: boolean;
  statusText: string;
  renderWidget?: (state: HumanCheckState) => ReactNode;
  error?: string;
  onRetry?: () => void;
  retryLabel: string;
  signInText: string;
  signInHref: string;
}

export function HumanCheck({
  state,
  required,
  statusText,
  renderWidget,
  error,
  onRetry,
  retryLabel,
  signInText,
  signInHref,
}: HumanCheckProps) {
  const widget = renderWidget?.(state) ?? (
    <Box
      p="md"
      style={{
        border: "1px solid var(--smash-input-border)",
        borderRadius: "var(--smash-radius-control)",
        textAlign: "center",
      }}
    >
      <Text size="sm" c="dimmed">
        {statusText}
      </Text>
    </Box>
  );

  return (
    <Stack gap="xs">
      {widget}
      {error && (
        <Group gap="xs" role="alert">
          <IconAlertCircle
            size={16}
            style={{ color: "var(--mantine-color-error)" }}
          />
          <Text size="sm" style={{ color: "var(--mantine-color-error)" }}>
            {error}
          </Text>
        </Group>
      )}
      {(state === "failed" || state === "expired") && onRetry && (
        <Button
          variant="outline"
          onClick={onRetry}
          style={{ minHeight: "var(--smash-control-height-touch)" }}
        >
          {retryLabel}
        </Button>
      )}
      {required && (
        <Text size="sm" ta="center">
          <Anchor
            href={signInHref}
            style={{
              minHeight: "var(--smash-touch-target)",
              display: "inline-block",
              lineHeight: "var(--smash-touch-target)",
            }}
          >
            {signInText}
          </Anchor>
        </Text>
      )}
    </Stack>
  );
}
