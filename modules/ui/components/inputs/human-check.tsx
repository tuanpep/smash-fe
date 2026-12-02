"use client";

import { Box, Stack, Text } from "@mantine/core";
import type { ReactNode } from "react";

export type HumanCheckState =
  "idle" | "checking" | "passed" | "failed" | "expired" | "unavailable";

export interface HumanCheckProps {
  state: HumanCheckState;
  renderWidget?: (state: HumanCheckState) => ReactNode;
  error?: string;
}

export function HumanCheck({ state, renderWidget, error }: HumanCheckProps) {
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
        Human verification widget
      </Text>
      <Text size="xs" c="dimmed">
        State: {state}
      </Text>
    </Box>
  );

  return (
    <Stack gap="xs">
      {widget}
      {error && (
        <Text c="error" size="sm">
          {error}
        </Text>
      )}
    </Stack>
  );
}
