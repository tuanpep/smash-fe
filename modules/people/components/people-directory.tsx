"use client";

import {
  Avatar,
  Group,
  Select,
  Stack,
  Tabs,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from "@mantine/core";
import {
  IconChevronRight,
  IconMapPin,
  IconSearch,
  IconTrophy,
  IconUserHeart,
  IconUsers,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import { useMemo } from "react";

import { AREA_OPTIONS, areaLabel } from "@/lib/areas";
import { levelOrder, type LevelId } from "@/lib/theme/smash-tokens";
import { useMatchClient } from "@/modules/matches/match-client-context";
import { LevelBadge } from "@/modules/ui/components/display/level-badge";
import { BrowsePage } from "@/modules/ui/components/layout/browse-page";

import { peopleSearchParams } from "../lib/search-params";
import { usePeopleClient } from "../people-client-context";

import classes from "./people-directory.module.css";

export function PeopleDirectory() {
  const t = useTranslations("People");
  const tLevel = useTranslations("Level.label");
  const locale = useLocale();
  const peopleClient = usePeopleClient();
  const matchClient = useMatchClient();
  const [filter, setFilter] = useQueryStates(peopleSearchParams);

  const levelLabels = useMemo(() => {
    const labels = {} as Record<LevelId, string>;
    for (const id of levelOrder) {
      labels[id] = tLevel(id);
    }
    return labels;
  }, [tLevel]);

  const followedIds = matchClient.listFollowedHostIds();

  const query = useQuery({
    queryKey: ["people", filter, followedIds.join(",")],
    queryFn: () =>
      peopleClient.listPeople(
        {
          q: filter.q,
          area: filter.area,
          level: filter.level,
          followingOnly: filter.tab === "following",
        },
        followedIds,
      ),
  });

  const areaData = [
    { value: "all", label: t("areaAll") },
    ...AREA_OPTIONS.map((option) => ({
      value: option.code,
      label: locale.startsWith("vi") ? option.nameVi : option.nameEn,
    })),
  ];

  const levelData = [
    { value: "all", label: t("levelAll") },
    ...levelOrder.map((id) => ({ value: id, label: levelLabels[id] })),
  ];

  return (
    <BrowsePage data-testid="people-directory">
      <Title order={1}>{t("title")}</Title>
      <Tabs
        value={filter.tab}
        onChange={(value) => {
          if (value === "all" || value === "following") {
            void setFilter({ tab: value });
          }
        }}
      >
        <Tabs.List>
          <Tabs.Tab
            value="all"
            leftSection={<IconUsers size={14} stroke={1.7} />}
          >
            {t("tabs.all")}
          </Tabs.Tab>
          <Tabs.Tab
            value="following"
            leftSection={<IconUserHeart size={14} stroke={1.7} />}
          >
            {t("tabs.following")}
          </Tabs.Tab>
        </Tabs.List>
      </Tabs>

      <div className={classes.filters}>
        <TextInput
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          leftSection={<IconSearch size={14} stroke={1.7} aria-hidden />}
          value={filter.q}
          onChange={(event) => {
            void setFilter({ q: event.currentTarget.value });
          }}
        />
        <Select
          label={t("areaLabel")}
          data={areaData}
          value={filter.area}
          allowDeselect={false}
          leftSection={<IconMapPin size={14} stroke={1.7} aria-hidden />}
          onChange={(value) => value && void setFilter({ area: value })}
        />
        <Select
          label={t("levelLabel")}
          data={levelData}
          value={filter.level}
          allowDeselect={false}
          leftSection={<IconTrophy size={14} stroke={1.7} aria-hidden />}
          onChange={(value) => value && void setFilter({ level: value })}
        />
      </div>

      {query.isSuccess && query.data.length === 0 && (
        <Text data-testid="people-empty">
          {filter.tab === "following" ? t("emptyFollowing") : t("empty")}
        </Text>
      )}

      {query.isSuccess && query.data.length > 0 && (
        <div className={classes.list}>
          {query.data.map((person) => (
            <UnstyledButton
              key={person.id}
              component="a"
              href={`/people/${person.id}`}
              className={classes.row}
              data-testid={`person-row-${person.id}`}
            >
              <Group wrap="nowrap">
                <Avatar radius="xl">{person.initials}</Avatar>
                <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                  <Text fw={600} lineClamp={1}>
                    {person.displayName}
                  </Text>
                  <Group gap="xs">
                    {person.level && (
                      <LevelBadge
                        level={person.level}
                        label={levelLabels[person.level]}
                      />
                    )}
                    {person.areaCode && (
                      <Text size="sm" c="dimmed">
                        {areaLabel(person.areaCode, locale) ?? person.areaCode}
                      </Text>
                    )}
                  </Group>
                  {person.isHost && (
                    <Text size="sm" c="dimmed">
                      {t("hostedCount", { count: person.hostedCount })}
                    </Text>
                  )}
                </Stack>
                <IconChevronRight
                  size={18}
                  stroke={1.7}
                  aria-hidden
                  style={{
                    color: "var(--mantine-color-dimmed)",
                    flexShrink: 0,
                  }}
                />
              </Group>
            </UnstyledButton>
          ))}
        </div>
      )}
    </BrowsePage>
  );
}
