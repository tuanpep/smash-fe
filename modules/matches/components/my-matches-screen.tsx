"use client";

import { Button, Skeleton, Stack, Tabs, Text, Title } from "@mantine/core";
import {
  IconBallTennis,
  IconCalendarEvent,
  IconHistory,
  IconPlus,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useQueryStates } from "nuqs";
import { useMemo } from "react";

import { areaLabel } from "@/lib/areas";
import { levelOrder, type LevelId } from "@/lib/theme/smash-tokens";
import { BrowsePage } from "@/modules/ui/components/layout/browse-page";

import { useMatchClient } from "../match-client-context";
import { myMatchesTabParams } from "../lib/search-params";
import type { MyMatchesTab } from "../lib/types";

import { MatchCard } from "./match-card";

export function MyMatchesScreen() {
  const t = useTranslations("Me");
  const tLevel = useTranslations("Level.label");
  const locale = useLocale();
  const client = useMatchClient();
  const [params, setParams] = useQueryStates(myMatchesTabParams);
  const tab = params.tab as MyMatchesTab;

  const levelLabels = useMemo(() => {
    const labels = {} as Record<LevelId, string>;
    for (const id of levelOrder) {
      labels[id] = tLevel(id);
    }
    return labels;
  }, [tLevel]);

  const query = useQuery({
    queryKey: ["my-matches", tab],
    queryFn: () => client.listMyMatches(tab),
  });

  const emptyMessage =
    tab === "hosted"
      ? t("emptyHosted")
      : tab === "past"
        ? t("emptyPast")
        : t("emptyUpcoming");

  return (
    <BrowsePage data-testid="my-matches">
      <Title order={1}>{t("title")}</Title>
      <Tabs
        value={tab}
        onChange={(value) => {
          if (value === "upcoming" || value === "hosted" || value === "past") {
            void setParams({ tab: value });
          }
        }}
      >
        <Tabs.List>
          <Tabs.Tab
            value="upcoming"
            leftSection={<IconCalendarEvent size={14} stroke={1.7} />}
          >
            {t("tabs.upcoming")}
          </Tabs.Tab>
          <Tabs.Tab
            value="hosted"
            leftSection={<IconBallTennis size={14} stroke={1.7} />}
          >
            {t("tabs.hosted")}
          </Tabs.Tab>
          <Tabs.Tab
            value="past"
            leftSection={<IconHistory size={14} stroke={1.7} />}
          >
            {t("tabs.past")}
          </Tabs.Tab>
        </Tabs.List>
      </Tabs>

      {query.isPending && (
        <Stack gap={0}>
          <Skeleton height={140} radius={0} />
          <Skeleton height={140} radius={0} />
        </Stack>
      )}

      {query.isSuccess && query.data.length === 0 && (
        <Stack gap="sm" data-testid="my-matches-empty">
          <Text>{emptyMessage}</Text>
          <GroupCtas
            tab={tab}
            browseLabel={t("browse")}
            createLabel={t("create")}
          />
        </Stack>
      )}

      {query.isSuccess && query.data.length > 0 && (
        <Stack
          gap={0}
          style={{
            border: "1px solid var(--antd-color-border)",
            borderRadius: "var(--mantine-radius-md)",
            overflow: "hidden",
          }}
        >
          {query.data.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              areaName={areaLabel(match.areaCode, locale) ?? match.areaCode}
              levelLabels={levelLabels}
            />
          ))}
        </Stack>
      )}
    </BrowsePage>
  );
}

function GroupCtas({
  tab,
  browseLabel,
  createLabel,
}: {
  tab: MyMatchesTab;
  browseLabel: string;
  createLabel: string;
}) {
  return (
    <Stack gap="xs">
      {tab === "hosted" ? (
        <Button
          component="a"
          href="/matches/new"
          leftSection={<IconPlus size={16} stroke={1.8} />}
        >
          {createLabel}
        </Button>
      ) : (
        <Button
          component="a"
          href="/"
          variant="default"
          leftSection={<IconBallTennis size={16} stroke={1.7} />}
        >
          {browseLabel}
        </Button>
      )}
    </Stack>
  );
}
