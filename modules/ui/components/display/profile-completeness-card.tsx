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
  title?: string;
  description?: string;
  ariaLabel?: string;
  onDismiss?: () => void;
  dismissAriaLabel?: string;
}

export function ProfileCompletenessCard({
  value,
  title = "Complete your profile",
  description,
  ariaLabel = "Profile completion progress",
  onDismiss,
  dismissAriaLabel = "Dismiss",
}: ProfileCompletenessCardProps) {
  return (
    <Paper withBorder p="md" pos="relative">
      {onDismiss && (
        <CloseButton
          aria-label={dismissAriaLabel}
          onClick={onDismiss}
          pos="absolute"
          top="md"
          right="md"
          style={{ minHeight: 44, minWidth: 44 }}
        />
      )}
      <Stack gap="sm">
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
    </Paper>
  );
}
