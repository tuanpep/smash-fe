"use client";

import { Button, Stack, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { LevelPicker } from "@/modules/ui/components/inputs/level-picker";
import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";
import { levelOrder, type LevelId } from "@/modules/ui/theme/smash-tokens";

export type LevelSheetProps = {
  opened: boolean;
  onClose: () => void;
  initialLevel?: LevelId | null;
  saving?: boolean;
  error?: string | null;
  onSaveAndJoin: (level: LevelId) => void;
  onSkipAndJoin: () => void;
};

export function LevelSheet({
  opened,
  onClose,
  initialLevel = null,
  saving = false,
  error = null,
  onSaveAndJoin,
  onSkipAndJoin,
}: LevelSheetProps) {
  const t = useTranslations("Prompt.level");
  const tLevel = useTranslations("Level.label");
  const tCommon = useTranslations("Common");
  const [level, setLevel] = useState<LevelId | null>(initialLevel);

  const labels = Object.fromEntries(
    levelOrder.map((id) => [id, tLevel(id)]),
  ) as Record<LevelId, string>;

  return (
    <BottomSheet
      opened={opened}
      onClose={onClose}
      title={t("title")}
      closeLabel={tCommon("close")}
      data-testid="prompt-level-sheet"
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          {t("help")}
        </Text>
        <LevelPicker
          value={level}
          onChange={setLevel}
          labels={labels}
          name="prompt-level"
        />
        {error ? (
          <Text
            size="sm"
            c="var(--mantine-color-error)"
            role="status"
            aria-live="assertive"
            data-testid="prompt-level-sheet-error"
          >
            {error}
          </Text>
        ) : null}
        <Button
          data-testid="prompt-level-save-join"
          fullWidth
          disabled={!level || saving}
          loading={saving}
          loaderProps={{ "aria-label": t("saving") }}
          onClick={() => {
            if (level) {
              onSaveAndJoin(level);
            }
          }}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {saving ? t("saving") : t("saveJoin")}
        </Button>
        <Button
          data-testid="prompt-level-skip-join"
          fullWidth
          variant="subtle"
          disabled={saving}
          onClick={onSkipAndJoin}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {t("skipJoin")}
        </Button>
      </Stack>
    </BottomSheet>
  );
}
