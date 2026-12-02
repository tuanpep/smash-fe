"use client";

import { Badge, useMantineTheme } from "@mantine/core";
import type { LevelId } from "../../theme/smash-tokens";

export interface LevelBadgeProps {
  level: LevelId;
  label: string;
}

export function LevelBadge({ level, label }: LevelBadgeProps) {
  const theme = useMantineTheme();
  const { color } = theme.other.levelBadge[level];

  return (
    <Badge color={color} variant="light">
      {label}
    </Badge>
  );
}
