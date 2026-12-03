"use client";

import { Button, Checkbox, Stack, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";

import { emptyHostTags, type HostConductTags } from "../lib/types";

export type RatingSheetProps = {
  opened: boolean;
  onClose: () => void;
  hostName: string;
  venue: string;
  saving?: boolean;
  error?: string | null;
  onSubmit: (tags: HostConductTags) => void;
  onSkip: () => void;
};

export function RatingSheet({
  opened,
  onClose,
  hostName,
  venue,
  saving = false,
  error = null,
  onSubmit,
  onSkip,
}: RatingSheetProps) {
  const t = useTranslations("Reputation.sheet");
  const tCommon = useTranslations("Common");
  const [tags, setTags] = useState<HostConductTags>(emptyHostTags);

  function toggle(key: keyof HostConductTags) {
    setTags((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <BottomSheet
      opened={opened}
      onClose={onClose}
      title={t("title")}
      closeLabel={tCommon("close")}
      data-testid="rating-sheet"
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed" data-testid="rating-sheet-subtitle">
          {t("subtitle", { host: hostName, venue })}
        </Text>

        <Checkbox
          label={t("onTime")}
          checked={tags.onTime}
          onChange={() => toggle("onTime")}
          data-testid="rating-tag-on-time"
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
            body: { alignItems: "center" },
          }}
        />
        <Checkbox
          label={t("courtAsPosted")}
          checked={tags.courtAsPosted}
          onChange={() => toggle("courtAsPosted")}
          data-testid="rating-tag-court"
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
            body: { alignItems: "center" },
          }}
        />
        <Checkbox
          label={t("fair")}
          checked={tags.fair}
          onChange={() => toggle("fair")}
          data-testid="rating-tag-fair"
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
            body: { alignItems: "center" },
          }}
        />

        {error ? (
          <Text
            size="sm"
            c="var(--mantine-color-error)"
            role="status"
            aria-live="assertive"
            data-testid="rating-sheet-error"
          >
            {error}
          </Text>
        ) : null}

        <Button
          data-testid="rating-submit"
          fullWidth
          loading={saving}
          disabled={saving}
          loaderProps={{ "aria-label": t("saving") }}
          onClick={() => onSubmit(tags)}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {saving ? t("saving") : t("submit")}
        </Button>
        <Button
          data-testid="rating-skip"
          fullWidth
          variant="subtle"
          disabled={saving}
          onClick={onSkip}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {t("skip")}
        </Button>
      </Stack>
    </BottomSheet>
  );
}
