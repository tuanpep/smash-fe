"use client";

import {
  Anchor,
  Avatar,
  Button,
  Group,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconMapPin,
  IconRefresh,
  IconUserPlus,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { areaLabel } from "@/lib/areas";
import { levelOrder, type LevelId } from "@/lib/theme/smash-tokens";
import { MatchCard } from "@/modules/matches/components/match-card";
import { useMatchClient } from "@/modules/matches/match-client-context";
import { HostReputation } from "@/modules/reputation/components/host-reputation";
import { LevelBadge } from "@/modules/ui/components/display/level-badge";
import { BrowsePage } from "@/modules/ui/components/layout/browse-page";

import { usePeopleClient } from "../people-client-context";

export function PersonProfile({ personId }: { personId: string }) {
  const t = useTranslations("People.profile");
  const tPeople = useTranslations("People");
  const tLevel = useTranslations("Level.label");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const peopleClient = usePeopleClient();
  const matchClient = useMatchClient();
  const [following, setFollowing] = useState<boolean | null>(null);

  const levelLabels = useMemo(() => {
    const labels = {} as Record<LevelId, string>;
    for (const id of levelOrder) {
      labels[id] = tLevel(id);
    }
    return labels;
  }, [tLevel]);

  const personQuery = useQuery({
    queryKey: ["person", personId],
    queryFn: () => peopleClient.getPerson(personId),
  });

  const matchesQuery = useQuery({
    queryKey: ["person-matches", personId],
    queryFn: async () => {
      const all = await matchClient.listMatches({ area: "all", level: "all" });
      return all.filter(
        (match) =>
          match.hostId === personId ||
          match.players.some((player) => player.id === personId),
      );
    },
  });

  if (personQuery.isPending) {
    return (
      <BrowsePage>
        <Text>{t("loadingLabel")}</Text>
      </BrowsePage>
    );
  }

  if (personQuery.isError || !personQuery.data) {
    return (
      <BrowsePage gap="sm" data-testid="person-profile-error">
        <Title order={1}>{t("errorTitle")}</Title>
        <Button
          variant="default"
          leftSection={<IconRefresh size={16} stroke={1.7} />}
          onClick={() => void personQuery.refetch()}
        >
          {tCommon("retry")}
        </Button>
        <Anchor href="/people">
          <Group gap={4} wrap="nowrap">
            <IconArrowLeft size={14} stroke={1.8} aria-hidden />
            {t("back")}
          </Group>
        </Anchor>
      </BrowsePage>
    );
  }

  const person = personQuery.data;
  const isFollowing = following ?? matchClient.isFollowing(person.id);

  return (
    <BrowsePage data-testid="person-profile">
      <Anchor href="/people" size="sm">
        <Group gap={4} wrap="nowrap">
          <IconArrowLeft size={14} stroke={1.8} aria-hidden />
          {t("back")}
        </Group>
      </Anchor>
      <Group align="flex-start" wrap="nowrap">
        <Avatar size={64} radius="xl">
          {person.initials}
        </Avatar>
        <Stack gap={4} style={{ flex: 1 }}>
          <Title order={1}>{person.displayName}</Title>
          <Group gap="xs">
            {person.level && (
              <LevelBadge
                level={person.level}
                label={levelLabels[person.level]}
              />
            )}
            {person.areaCode && (
              <Group gap={4} wrap="nowrap">
                <IconMapPin size={14} stroke={1.7} aria-hidden />
                <Text size="sm" c="dimmed">
                  {areaLabel(person.areaCode, locale) ?? person.areaCode}
                </Text>
              </Group>
            )}
          </Group>
          {person.isHost && (
            <Text size="sm" c="dimmed">
              {tPeople("hostedCount", { count: person.hostedCount })}
            </Text>
          )}
        </Stack>
        {person.isHost && (
          <Button
            variant={isFollowing ? "filled" : "default"}
            leftSection={<IconUserPlus size={16} stroke={1.8} />}
            aria-pressed={isFollowing}
            onClick={() => {
              void matchClient
                .setFollowing(person.id, !isFollowing)
                .then((next) => setFollowing(next));
            }}
          >
            {isFollowing ? t("following") : t("follow")}
          </Button>
        )}
      </Group>

      {person.isHost && <HostReputation hostId={person.id} />}

      <Stack gap="sm">
        <Title order={3}>{t("recentMatches")}</Title>
        {matchesQuery.isSuccess && matchesQuery.data.length === 0 && (
          <Text c="dimmed">{t("emptyMatches")}</Text>
        )}
        {matchesQuery.isSuccess && matchesQuery.data.length > 0 && (
          <Stack
            gap={0}
            style={{
              border: "1px solid var(--antd-color-border)",
              borderRadius: "var(--mantine-radius-md)",
              overflow: "hidden",
            }}
          >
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
      </Stack>
    </BrowsePage>
  );
}
