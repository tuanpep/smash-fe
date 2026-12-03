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

import classes from "./profile-completeness-card.module.css";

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
        {/*
          Do not put role/aria-value* on Progress root — Mantine places
          role=progressbar on Progress.Section; aria-label must live there too.
        */}
        <Progress value={value} aria-label={ariaLabel} />
        {children}
      </Stack>
      {onDismiss && (
        <CloseButton
          aria-label={dismissAriaLabel}
          onClick={onDismiss}
          pos="absolute"
          top={8}
          right={8}
          className={classes["close-button"]}
          style={{
            minHeight: "var(--smash-touch-target)",
            minWidth: "var(--smash-touch-target)",
          }}
        />
      )}
    </Paper>
  );
}
