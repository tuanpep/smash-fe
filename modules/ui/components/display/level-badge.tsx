"use client";

import { Badge } from "@mantine/core";
import type { LevelId } from "@/lib/theme/smash-tokens";

export interface LevelBadgeProps {
  level: LevelId;
  label: string;
  "data-testid"?: string;
}

export function LevelBadge({
  level,
  label,
  "data-testid": dataTestId,
}: LevelBadgeProps) {
  return (
    <Badge
      variant="light"
      data-testid={dataTestId}
      style={{
        backgroundColor: `var(--smash-level-${level}-bg)`,
        color: `var(--smash-level-${level}-fg)`,
        borderColor: `var(--smash-level-${level}-bd)`,
        borderWidth: "1px",
        borderStyle: "solid",
      }}
    >
      {label}
    </Badge>
  );
}
