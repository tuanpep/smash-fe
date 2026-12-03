"use client";

import {
  Group,
  Progress,
  Stack,
  Text,
  UnstyledButton,
  VisuallyHidden,
} from "@mantine/core";
import {
  IconArrowRight,
  IconCoin,
  IconMapPin,
  IconUsers,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";

import type { LevelId } from "@/lib/theme/smash-tokens";
import { LevelBadge } from "@/modules/ui/components/display/level-badge";
import { UserAvatar } from "@/modules/ui/components/display/user-avatar";

import type { SmashMatch } from "../lib/types";
import { isMatchFull, spotsLeft } from "../lib/types";

import classes from "./match-card.module.css";

export function MatchCard({
  match,
  areaName,
  levelLabels,
}: {
  match: SmashMatch;
  areaName: string;
  levelLabels: Record<LevelId, string>;
}) {
  const tCard = useTranslations("Match.card");
  const tDay = useTranslations("Match.day");
  const tFeed = useTranslations("Match.feed");
  const tDetail = useTranslations("Match.detail");
  const left = spotsLeft(match);
  const full = isMatchFull(match);
  const openLevel = match.levelMin == null && match.levelMax == null;
  const filled =
    match.spotsTotal === 0
      ? 0
      : Math.round((match.players.length / match.spotsTotal) * 100);
  const schedule = tCard("schedule", {
    day: tDay(match.day),
    start: match.start,
    end: match.end,
  });
  const priceLabel = tCard("price", { amount: match.priceAmount });

  return (
    <UnstyledButton
      component="a"
      href={`/matches/${match.id}`}
      className={classes.post}
      data-testid={`match-card-${match.id}`}
    >
      <div className={classes["post-inner"]}>
        <UserAvatar
          displayName={match.hostName}
          initials={match.hostInitials}
          size={40}
          data-testid="match-card-avatar"
        />

        <Stack gap="sm" className={classes["post-body"]}>
          <Group gap={6} wrap="nowrap" className={classes["post-header"]}>
            <Text fw={700} size="sm" lineClamp={1}>
              {match.hostName}
            </Text>
            <Text size="sm" c="dimmed" aria-hidden>
              ·
            </Text>
            <Text
              size="sm"
              c="dimmed"
              lineClamp={1}
              data-testid="match-card-host-name"
            >
              {schedule}
            </Text>
          </Group>

          <Stack gap={4}>
            <Text className={classes.headline} lineClamp={2}>
              {match.venue}
            </Text>
            {match.note && (
              <Text size="sm" c="dimmed" lineClamp={2}>
                {match.note}
              </Text>
            )}
          </Stack>

          <div className={classes.embed}>
            <Group gap="xs" wrap="wrap" className={classes["embed-meta"]}>
              <span className={classes.chip}>
                <IconMapPin size={14} stroke={1.7} aria-hidden />
                <Text size="xs" component="span" lineClamp={1}>
                  {areaName}
                </Text>
              </span>
              <span className={classes.chip}>
                <IconCoin size={14} stroke={1.7} aria-hidden />
                <Text size="xs" component="span">
                  {priceLabel}
                </Text>
              </span>
            </Group>

            {!openLevel && (
              <Group gap={4} aria-label={tFeed("levelLabel")}>
                {match.levelMin && (
                  <LevelBadge
                    level={match.levelMin}
                    label={levelLabels[match.levelMin]}
                  />
                )}
                {match.levelMax && match.levelMax !== match.levelMin && (
                  <LevelBadge
                    level={match.levelMax}
                    label={levelLabels[match.levelMax]}
                  />
                )}
              </Group>
            )}

            <Progress
              value={filled}
              size={6}
              radius="xl"
              color={full ? "gray" : "blue"}
              aria-label={tCard("spotsLeftSr", {
                left,
                total: match.spotsTotal,
              })}
            />
          </div>

          <Group
            justify="space-between"
            wrap="nowrap"
            className={classes["action-row"]}
          >
            <Group gap={6} wrap="nowrap">
              <IconUsers size={16} stroke={1.7} aria-hidden />
              <Text size="sm">
                {match.players.length}/{match.spotsTotal}
              </Text>
              <Text size="sm" c="dimmed">
                {full ? tCard("full") : tCard("spotsLeft", { count: left })}
              </Text>
            </Group>
            {!full && (
              <Group gap={4} wrap="nowrap" className={classes.cta}>
                <Text size="sm" fw={600}>
                  {tDetail("join")}
                </Text>
                <IconArrowRight size={15} stroke={2} aria-hidden />
              </Group>
            )}
          </Group>

          <VisuallyHidden>
            {tCard("spotsLeftSr", { left, total: match.spotsTotal })}
            {tCard("hostedBy", { name: match.hostName })}
            {tDetail("place")}: {areaName}
            {priceLabel}
          </VisuallyHidden>
        </Stack>
      </div>
    </UnstyledButton>
  );
}
