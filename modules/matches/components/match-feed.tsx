"use client";

import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Indicator,
  Skeleton,
  Stack,
  Text,
  Title,
  VisuallyHidden,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconActivity,
  IconFilter,
  IconMapPin,
  IconPencilPlus,
  IconRefresh,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import { useMemo, type ReactNode } from "react";

import { areaLabel } from "@/lib/areas";
import { levelOrder, type LevelId } from "@/lib/theme/smash-tokens";
import { UserAvatar } from "@/modules/ui/components/display/user-avatar";
import { BrowsePage } from "@/modules/ui/components/layout/browse-page";
import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";

import { useMatchClient } from "../match-client-context";
import { matchFeedSearchParams } from "../lib/search-params";

import { ActivityStrip } from "./activity-strip";
import { DiscoverFilters } from "./discover-rail";
import { MatchCard } from "./match-card";

import classes from "./match-card.module.css";

export function MatchFeed({
  welcomeName,
  hostGate,
}: {
  welcomeName?: string | null;
  hostGate: ReactNode;
}) {
  const t = useTranslations("Match.feed");
  const tLevel = useTranslations("Level.label");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const client = useMatchClient();
  const [filter, setFilter] = useQueryStates(matchFeedSearchParams);
  const [filtersOpen, filtersHandlers] = useDisclosure(false);
  const [activityOpen, activityHandlers] = useDisclosure(false);

  const levelLabels = useMemo(() => {
    const labels = {} as Record<LevelId, string>;
    for (const id of levelOrder) {
      labels[id] = tLevel(id);
    }
    return labels;
  }, [tLevel]);

  const followingOnly = filter.following === "1";

  const matchesQuery = useQuery({
    queryKey: ["matches", filter.area, filter.level, filter.following],
    queryFn: () =>
      client.listMatches({
        area: filter.area,
        level: filter.level,
        followingOnly,
      }),
  });

  const filtersActive =
    filter.area !== "all" || filter.level !== "all" || followingOnly;

  const activeFilterCount = [
    filter.area !== "all",
    filter.level !== "all",
    followingOnly,
  ].filter(Boolean).length;

  const initials = welcomeName
    ? welcomeName
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "SM";

  const areaSummary =
    filter.area === "all"
      ? t("areaAll")
      : (areaLabel(filter.area, locale) ?? filter.area);
  const levelSummary =
    filter.level === "all"
      ? t("allLevels")
      : (levelLabels[filter.level as LevelId] ?? filter.level);

  return (
    <BrowsePage gap={0} flush data-testid="match-feed">
      <Stack gap="xs" className={classes["feed-header"]}>
        <Group
          justify="space-between"
          align="flex-start"
          wrap="nowrap"
          gap="sm"
        >
          <Stack gap={4} style={{ minWidth: 0, flex: 1 }}>
            <Title order={1}>{t("title")}</Title>
            {welcomeName && (
              <Text size="sm" c="dimmed" lineClamp={1}>
                {t("welcome", { name: welcomeName })}
              </Text>
            )}
          </Stack>
          <Group gap="xs" wrap="nowrap">
            <Indicator
              inline
              label={filtersActive ? activeFilterCount : undefined}
              size={16}
              disabled={!filtersActive}
              color="blue"
            >
              <ActionIcon
                variant="default"
                size="lg"
                radius="xl"
                aria-label={t("openFilters")}
                onClick={filtersHandlers.open}
                data-testid="match-open-filters"
              >
                <IconFilter size={18} stroke={1.7} />
              </ActionIcon>
            </Indicator>
            <ActionIcon
              variant="default"
              size="lg"
              radius="xl"
              aria-label={t("openActivity")}
              onClick={activityHandlers.open}
              data-testid="match-open-activity"
            >
              <IconActivity size={18} stroke={1.7} />
            </ActionIcon>
          </Group>
        </Group>

        {filtersActive && (
          <Group gap="xs" wrap="wrap" data-testid="match-active-filters">
            {filter.area !== "all" && (
              <Badge variant="light" size="sm">
                {areaSummary}
              </Badge>
            )}
            {filter.level !== "all" && (
              <Badge variant="light" size="sm">
                {levelSummary}
              </Badge>
            )}
            {followingOnly && (
              <Badge variant="light" size="sm">
                {t("followingOnly")}
              </Badge>
            )}
            <Button
              variant="subtle"
              size="compact-sm"
              onClick={() => {
                void setFilter({ area: "all", level: "all", following: "0" });
              }}
            >
              {t("clearFilters")}
            </Button>
          </Group>
        )}
      </Stack>

      <div className={classes.stream}>
        <div className={classes.composer}>
          <Group align="center" wrap="nowrap" gap="sm" px="md">
            <UserAvatar
              displayName={welcomeName ?? "Smash"}
              initials={initials}
              size={40}
            />
            <Text
              size="sm"
              className={classes["composer-hint"]}
              style={{ flex: 1 }}
            >
              <IconPencilPlus size={16} stroke={1.7} aria-hidden />
              {t("composerPlaceholder")}
            </Text>
            {hostGate}
          </Group>
        </div>

        {matchesQuery.isPending && (
          <Stack gap={0}>
            <VisuallyHidden data-testid="match-feed-loading">
              {tCommon("loading")}
            </VisuallyHidden>
            <Skeleton height={120} radius={0} />
            <Skeleton height={120} radius={0} />
          </Stack>
        )}

        {matchesQuery.isError && (
          <Stack
            gap="sm"
            p="md"
            data-testid="match-feed-error"
            align="flex-start"
          >
            <Title order={3}>{t("errorTitle")}</Title>
            <Button
              variant="default"
              leftSection={<IconRefresh size={16} stroke={1.7} />}
              onClick={() => {
                void matchesQuery.refetch();
              }}
            >
              {tCommon("retry")}
            </Button>
          </Stack>
        )}

        {matchesQuery.isSuccess && matchesQuery.data.length === 0 && (
          <Stack
            gap="sm"
            p="xl"
            data-testid="match-feed-empty"
            align="flex-start"
          >
            <Title order={3}>
              {filtersActive ? t("emptyFilteredTitle") : t("emptyTitle")}
            </Title>
            <Button
              variant="default"
              leftSection={<IconMapPin size={16} stroke={1.7} />}
              onClick={() => {
                if (filtersActive) {
                  void setFilter({ area: "all", level: "all", following: "0" });
                  return;
                }
                filtersHandlers.open();
              }}
            >
              {filtersActive ? t("clearFilters") : t("changeArea")}
            </Button>
          </Stack>
        )}

        {matchesQuery.isSuccess && matchesQuery.data.length > 0 && (
          <Stack gap={0} aria-label={t("listLabel")}>
            {matchesQuery.data.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                areaName={areaLabel(match.areaCode, locale) ?? match.areaCode}
                levelLabels={levelLabels}
              />
            ))}
          </Stack>
        )}
      </div>

      <BottomSheet
        opened={filtersOpen}
        onClose={filtersHandlers.close}
        title={t("filtersTitle")}
        closeLabel={tCommon("close")}
        data-testid="match-filters-sheet"
      >
        <Stack gap="md">
          <DiscoverFilters />
          {filtersActive && (
            <Button
              variant="default"
              onClick={() => {
                void setFilter({ area: "all", level: "all", following: "0" });
              }}
            >
              {t("clearFilters")}
            </Button>
          )}
        </Stack>
      </BottomSheet>

      <BottomSheet
        opened={activityOpen}
        onClose={activityHandlers.close}
        title={t("activityTitle")}
        closeLabel={tCommon("close")}
        data-testid="match-activity-sheet"
      >
        <ActivityStrip emptyLabel={t("activityEmpty")} />
      </BottomSheet>
    </BrowsePage>
  );
}
