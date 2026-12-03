"use client";

import { Anchor, Badge, Group, Stack, Text } from "@mantine/core";
import { useLocale, useTranslations } from "next-intl";

import { RosterRow } from "./roster-row";
import { LevelBadge } from "@/modules/ui/components/display/level-badge";
import type { LevelId } from "@/lib/theme/smash-tokens";

import { emailHideAt, guestEmailVisibility } from "../lib/email-access";
import type { SmashMatch } from "../lib/types";

export function MatchRoster({
  match,
  levelLabels,
  now,
}: {
  match: SmashMatch;
  levelLabels: Record<LevelId, string>;
  now: number;
}) {
  const t = useTranslations("Match.roster");
  const tDetail = useTranslations("Match.detail");
  const locale = useLocale();
  const visibility = guestEmailVisibility(match.endsAt, now);
  const hideDate = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
  }).format(new Date(emailHideAt(match.endsAt)));
  const hasGuest = match.players.some((player) => player.isGuest);

  return (
    <Stack gap="sm" data-testid="match-roster">
      <Text fw={600}>{t("playersTitle", { count: match.players.length })}</Text>
      {hasGuest && visibility === "open" && (
        <Text size="sm" c="dimmed">
          {t("emailNote", { date: hideDate })}
        </Text>
      )}
      {hasGuest && visibility === "expiring" && (
        <Text size="sm" c="dimmed">
          {t("emailExpiring", { date: hideDate })}
        </Text>
      )}
      {hasGuest && visibility === "masked" && (
        <Text size="sm" c="dimmed">
          {t("emailMasked")}
        </Text>
      )}
      {match.players.length === 0 ? (
        <Text c="dimmed" data-testid="roster-empty">
          {t("emptyTitle")}
        </Text>
      ) : (
        <Stack gap="sm">
          {match.players.map((player) => {
            const showEmail =
              player.isGuest && player.email && visibility !== "masked";
            return (
              <Group
                key={player.id}
                justify="space-between"
                align="flex-start"
                wrap="nowrap"
              >
                <Stack gap={4}>
                  <RosterRow
                    displayName={player.displayName}
                    initials={player.initials}
                  />
                  <Group gap="xs">
                    {player.isYou && (
                      <Badge variant="light">{tDetail("you")}</Badge>
                    )}
                    {player.isGuest && (
                      <Badge variant="outline">{tDetail("guestTag")}</Badge>
                    )}
                    {player.verified && (
                      <Badge variant="light" color="green">
                        {t("verified")}
                      </Badge>
                    )}
                    {player.level ? (
                      <LevelBadge
                        level={player.level}
                        label={levelLabels[player.level]}
                      />
                    ) : (
                      <Text size="xs" c="dimmed">
                        {t("levelUnset")}
                      </Text>
                    )}
                    {player.outsideRange && (
                      <Text size="xs" c="dimmed">
                        {t("outOfRange")}
                      </Text>
                    )}
                  </Group>
                  {showEmail && player.email && (
                    <Text size="sm">
                      {t("contact", { email: player.email })}
                    </Text>
                  )}
                  {player.isGuest && visibility === "masked" && (
                    <Text size="sm">{t("emailMaskedSr")}</Text>
                  )}
                </Stack>
                {showEmail && player.email && (
                  <Anchor
                    href={`mailto:${player.email}`}
                    aria-label={t("mailSr", { name: player.displayName })}
                    size="sm"
                  >
                    {t("mail")}
                  </Anchor>
                )}
              </Group>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
