"use client";

import { Chip, Group, Select, Stack } from "@mantine/core";
import { IconMapPin, IconTrophy, IconUserHeart } from "@tabler/icons-react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import { useMemo } from "react";

import { AREA_OPTIONS } from "@/lib/areas";
import { levelOrder, type LevelId } from "@/lib/theme/smash-tokens";

import { matchFeedSearchParams } from "../lib/search-params";

export function DiscoverFilters() {
  const t = useTranslations("Match.feed");
  const tLevel = useTranslations("Level.label");
  const locale = useLocale();
  const [filter, setFilter] = useQueryStates(matchFeedSearchParams);

  const levelLabels = useMemo(() => {
    const labels = {} as Record<LevelId, string>;
    for (const id of levelOrder) {
      labels[id] = tLevel(id);
    }
    return labels;
  }, [tLevel]);

  const areaData = [
    { value: "all", label: t("areaAll") },
    ...AREA_OPTIONS.map((option) => ({
      value: option.code,
      label: locale.startsWith("vi") ? option.nameVi : option.nameEn,
    })),
  ];

  const levelData = [
    { value: "all", label: t("allLevels") },
    ...levelOrder.map((id) => ({ value: id, label: levelLabels[id] })),
  ];

  const followingOnly = filter.following === "1";

  return (
    <Stack gap="md" data-testid="discover-filters">
      <Select
        size="md"
        label={t("areaLabel")}
        aria-label={t("areaLabel")}
        data={areaData}
        value={filter.area}
        allowDeselect={false}
        leftSection={<IconMapPin size={14} stroke={1.7} aria-hidden />}
        onChange={(value) => {
          if (value) void setFilter({ area: value });
        }}
        data-testid="match-filter-area"
      />
      <Select
        size="md"
        label={t("levelLabel")}
        aria-label={t("levelLabel")}
        data={levelData}
        value={
          levelData.some((item) => item.value === filter.level)
            ? filter.level
            : "all"
        }
        allowDeselect={false}
        leftSection={<IconTrophy size={14} stroke={1.7} aria-hidden />}
        onChange={(value) => {
          if (value) void setFilter({ level: value });
        }}
        data-testid="match-filter-level"
      />
      <Chip
        size="md"
        checked={followingOnly}
        onChange={(checked) => {
          void setFilter({ following: checked ? "1" : "0" });
        }}
        data-testid="match-filter-following"
      >
        <Group gap={6} wrap="nowrap">
          <IconUserHeart size={14} stroke={1.7} aria-hidden />
          {t("followingOnly")}
        </Group>
      </Chip>
    </Stack>
  );
}
