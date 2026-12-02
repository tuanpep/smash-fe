"use client";

import {
  CloseButton,
  Paper,
  Progress,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import type { ReactNode } from "react";

export interface ProfileCompletenessCardProps {
  value: number;
  title: string;
  description?: string;
  ariaLabel: string;
  onDismiss?: () => void;
  dismissAriaLabel: string;
  /** Optional chips or actions (e.g. missing-field shortcuts). */
  children?: ReactNode;
}

export function ProfileCompletenessCard({
  value,
  title,
  description,
  ariaLabel,
  onDismiss,
  dismissAriaLabel,
  children,
}: ProfileCompletenessCardProps) {
  return (
    <Paper
      withBorder
      p="md"
      pos="relative"
      data-testid="profile-completeness-card"
    >
      <Stack gap="sm" pr={onDismiss ? 36 : 0}>
        <Title order={6}>{title}</Title>
        {description && (
          <Text size="sm" c="dimmed">
            {description}
          </Text>
        )}
        <Progress
          value={value}
          aria-label={ariaLabel}
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={100}
          role="progressbar"
        />
        {children}
      </Stack>
      {onDismiss && (
        <CloseButton
          aria-label={dismissAriaLabel}
          onClick={onDismiss}
          pos="absolute"
          top={8}
          right={8}
          style={{ minHeight: 44, minWidth: 44 }}
        />
      )}
    </Paper>
  );
}
