"use client";

import { Button, Group } from "@mantine/core";
import { useTranslations } from "next-intl";

import { ProfileCompletenessCard } from "@/modules/ui/components/display/profile-completeness-card";

import type {
  ProfileCompleteness,
  ProfileCompletenessField,
} from "../lib/types";

const FIELD_TO_ITEM_KEY = {
  display_name: "name",
  avatar_url: "avatar",
  level: "level",
  area_code: "area",
} as const satisfies Record<
  ProfileCompletenessField,
  "name" | "avatar" | "level" | "area"
>;

export function ProfileCompletenessPanel({
  completeness,
  onDismiss,
  onChipClick,
}: {
  completeness: ProfileCompleteness;
  onDismiss: () => void;
  onChipClick: (field: ProfileCompletenessField) => void;
}) {
  const t = useTranslations("Profile");

  if (completeness.complete) {
    return null;
  }

  return (
    <ProfileCompletenessCard
      value={completeness.percent}
      title={t("card.title")}
      description={t("card.count", {
        done: completeness.done,
        total: completeness.total,
      })}
      ariaLabel={t("card.progressLabel")}
      onDismiss={onDismiss}
      dismissAriaLabel={t("card.dismiss")}
    >
      <Group gap="xs" data-testid="profile-completeness-chips">
        {completeness.missing.map((field) => (
          <Button
            key={field}
            variant="light"
            size="compact-md"
            radius="xl"
            onClick={() => onChipClick(field)}
            data-testid={`profile-chip-${FIELD_TO_ITEM_KEY[field]}`}
            style={{ minHeight: 44 }}
          >
            {t(`items.${FIELD_TO_ITEM_KEY[field]}`)}
          </Button>
        ))}
      </Group>
    </ProfileCompletenessCard>
  );
}
