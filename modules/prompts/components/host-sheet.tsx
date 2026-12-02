"use client";

import { Button, Stack, Text } from "@mantine/core";
import { useTranslations } from "next-intl";

import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";

export type HostSheetProps = {
  opened: boolean;
  onClose: () => void;
  saving?: boolean;
  error?: string | null;
  onContinue: () => void;
  onNotNow: () => void;
};

export function HostSheet({
  opened,
  onClose,
  saving = false,
  error = null,
  onContinue,
  onNotNow,
}: HostSheetProps) {
  const t = useTranslations("Prompt.host");
  const tPrompt = useTranslations("Prompt");
  const tCommon = useTranslations("Common");

  return (
    <BottomSheet
      opened={opened}
      onClose={onClose}
      title={t("title")}
      closeLabel={tCommon("close")}
      data-testid="prompt-host-sheet"
    >
      <Stack gap="md">
        <Text size="sm">{t("body")}</Text>
        {error ? (
          <Text
            size="sm"
            c="var(--mantine-color-error)"
            role="status"
            aria-live="assertive"
          >
            {error}
          </Text>
        ) : null}
        <Button
          data-testid="prompt-host-continue"
          fullWidth
          loading={saving}
          loaderProps={{ "aria-label": t("saving") }}
          onClick={onContinue}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {saving ? t("saving") : t("continue")}
        </Button>
        <Button
          data-testid="prompt-host-not-now"
          fullWidth
          variant="subtle"
          disabled={saving}
          onClick={onNotNow}
          styles={{
            root: { minHeight: "var(--smash-control-height-touch)" },
          }}
        >
          {tPrompt("later")}
        </Button>
      </Stack>
    </BottomSheet>
  );
}
