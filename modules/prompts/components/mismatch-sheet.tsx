"use client";

import { Button, Stack, Text } from "@mantine/core";
import { useTranslations } from "next-intl";

import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";
import type { LevelId } from "@/modules/ui/theme/smash-tokens";

export type MismatchSheetProps = {
  opened: boolean;
  onClose: () => void;
  mine: LevelId;
  range: [LevelId, LevelId];
  joining?: boolean;
  error?: string | null;
  onJoinAnyway: () => void;
  onChangeLevel: () => void;
  onBrowseOtherMatches: () => void;
};

export function MismatchSheet({
  opened,
  onClose,
  mine,
  range,
  joining = false,
  error = null,
  onJoinAnyway,
  onChangeLevel,
  onBrowseOtherMatches,
}: MismatchSheetProps) {
  const t = useTranslations("Prompt.level");
  const tLabel = useTranslations("Level.label");
  const tRange = useTranslations("Level");
  const tCommon = useTranslations("Common");

  const rangeLabel = tRange("rangeSr", {
    from: tLabel(range[0]),
    to: tLabel(range[1]),
  });

  return (
    <BottomSheet
      opened={opened}
      onClose={onClose}
      title={t("mismatchTitle", { range: rangeLabel })}
      closeLabel={tCommon("close")}
      data-testid="prompt-mismatch-sheet"
    >
      <Stack gap="md">
        <Text size="sm">{t("mismatchBody", { mine: tLabel(mine) })}</Text>
        {error ? (
          <Text
            size="sm"
            c="var(--mantine-color-error)"
            role="alert"
            data-testid="prompt-mismatch-sheet-error"
          >
            {error}
          </Text>
        ) : null}
        <Button
          data-testid="prompt-mismatch-join-anyway"
          fullWidth
          loading={joining}
          onClick={onJoinAnyway}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {t("joinAnyway")}
        </Button>
        <Button
          data-testid="prompt-mismatch-change-level"
          fullWidth
          variant="default"
          disabled={joining}
          onClick={onChangeLevel}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {t("changeLevel")}
        </Button>
        <Button
          data-testid="prompt-mismatch-browse"
          fullWidth
          variant="subtle"
          disabled={joining}
          onClick={onBrowseOtherMatches}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {t("otherMatches")}
        </Button>
      </Stack>
    </BottomSheet>
  );
}
