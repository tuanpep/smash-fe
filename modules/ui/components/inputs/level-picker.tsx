"use client";

import { Radio, useMantineTheme } from "@mantine/core";
import type { LevelId } from "../../theme/smash-tokens";

export interface LevelPickerProps {
  value: LevelId | null;
  onChange: (value: LevelId) => void;
  name?: string;
  labels: Record<LevelId, string>;
  error?: string;
}

export function LevelPicker({
  value,
  onChange,
  name = "level",
  labels,
  error,
}: LevelPickerProps) {
  const theme = useMantineTheme();

  return (
    <Radio.Group
      value={value ?? ""}
      onChange={(val) => onChange(val as LevelId)}
      name={name}
      error={error}
    >
      {theme.other.levelOrder.map((levelId: LevelId) => (
        <Radio.Card key={levelId} value={levelId}>
          <Radio.Indicator />
          {labels[levelId]}
        </Radio.Card>
      ))}
    </Radio.Group>
  );
}
