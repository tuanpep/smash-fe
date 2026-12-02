"use client";

import {
  CloseButton,
  Paper,
  Progress,
  Stack,
  Text,
  Title,
} from "@mantine/core";

export interface ProfileCompletenessCardProps {
  value: number;
  title: string;
  description?: string;
  ariaLabel: string;
  onDismiss?: () => void;
  dismissAriaLabel: string;
}

export function ProfileCompletenessCard({
  value,
  title,
  description,
  ariaLabel,
  onDismiss,
  dismissAriaLabel,
}: ProfileCompletenessCardProps) {
  return (
    <Paper withBorder p="md" pos="relative">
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
