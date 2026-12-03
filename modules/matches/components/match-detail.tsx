"use client";

import {
  Anchor,
  Button,
  Group,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconClock,
  IconCoin,
  IconLogin,
  IconMapPin,
  IconShare,
  IconTrophy,
  IconUserPlus,
  IconUsers,
  IconUserSearch,
} from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";

import { areaLabel } from "@/lib/areas";
import { levelOrder, type LevelId } from "@/lib/theme/smash-tokens";
import { LevelBadge } from "@/modules/ui/components/display/level-badge";
import { BrowsePage } from "@/modules/ui/components/layout/browse-page";
import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";

import type { MatchPlayer, SmashMatch } from "../lib/types";
import { isMatchFull, spotsLeft } from "../lib/types";
import { useMatchClient } from "../match-client-context";

import { GuestJoinSheet } from "./guest-join-sheet";
import { MatchCardHost } from "./match-card-host";
import { MatchRoster } from "./match-roster";

export type MatchDetailViewer = {
  emailVerified: boolean;
  isPending: boolean;
  asPlayer: MatchPlayer | null;
};

export type MatchJoinSlotProps = {
  matchId: string;
  joinLabel: string;
  triggerTestId?: string;
  onJoined: () => void;
  onNavigateFeed: () => void;
};

export function MatchDetailPending() {
  const t = useTranslations("Match.detail");
  return (
    <BrowsePage>
      <Text data-testid="match-detail-loading">{t("loadingLabel")}</Text>
    </BrowsePage>
  );
}

export function MatchDetail({
  matchId,
  viewer,
  hostReputation,
  postMatchRating,
  renderJoin,
}: {
  matchId: string;
  viewer?: MatchDetailViewer | null;
  hostReputation?: (hostId: string) => ReactNode;
  postMatchRating?: (match: SmashMatch, now: number) => ReactNode;
  renderJoin?: (props: MatchJoinSlotProps) => ReactNode;
}) {
  const t = useTranslations("Match.detail");
  const tCard = useTranslations("Match.card");
  const tDay = useTranslations("Match.day");
  const tRoster = useTranslations("Match.roster");
  const tLevel = useTranslations("Level.label");
  const tFeed = useTranslations("Match.feed");
  const tCommon = useTranslations("Common");
  const tGuest = useTranslations("Guest.sheet");
  const locale = useLocale();
  const router = useRouter();
  const client = useMatchClient();
  const queryClient = useQueryClient();
  const [joined, setJoined] = useState(false);
  const [waitlisted, setWaitlisted] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [guestSession, setGuestSession] = useState(0);
  const [gateOpen, setGateOpen] = useState(false);
  const [following, setFollowing] = useState<boolean | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [clock] = useState(() => Date.now());

  const levelLabels = useMemo(() => {
    const labels = {} as Record<LevelId, string>;
    for (const id of levelOrder) {
      labels[id] = tLevel(id);
    }
    return labels;
  }, [tLevel]);

  const matchQuery = useQuery({
    queryKey: ["match", matchId],
    queryFn: () => client.getMatch(matchId),
  });

  const match = matchQuery.data;

  if (matchQuery.isPending) {
    return <MatchDetailPending />;
  }

  if (matchQuery.isError || !match) {
    return (
      <BrowsePage gap="sm" data-testid="match-detail-error">
        <Title order={1}>{t("errorTitle")}</Title>
        <Button
          variant="default"
          onClick={() => {
            void matchQuery.refetch();
          }}
        >
          {tCommon("retry")}
        </Button>
        <Anchor href="/">{t("back")}</Anchor>
      </BrowsePage>
    );
  }

  const isFollowing = following ?? client.isFollowing(match.hostId);
  const left = spotsLeft(match);
  const full = isMatchFull(match);
  const area = areaLabel(match.areaCode, locale) ?? match.areaCode;
  const viewerPending = viewer?.isPending ?? false;
  const emailVerified = viewer?.emailVerified ?? false;

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: match?.venue, url });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareNote(tRoster("shareCopied"));
    } catch {
      setShareNote(null);
    }
  }

  function handleJoined(current: SmashMatch) {
    setJoined(true);
    const asPlayer = viewer?.asPlayer;
    if (asPlayer && !current.players.some((player) => player.isYou)) {
      void client.addPlayer(current.id, asPlayer).then(() =>
        queryClient.invalidateQueries({
          queryKey: ["match", current.id],
        }),
      );
    }
  }

  return (
    <BrowsePage data-testid="match-detail">
      <Anchor href="/" size="sm">
        <Group gap={4} wrap="nowrap">
          <IconArrowLeft size={14} stroke={1.8} aria-hidden />
          {t("back")}
        </Group>
      </Anchor>
      <Stack gap={4}>
        <Title order={1}>{match.venue}</Title>
        <Group gap={6} wrap="nowrap">
          <IconMapPin size={14} stroke={1.7} aria-hidden />
          <Text c="dimmed" size="sm">
            {area}
          </Text>
        </Group>
      </Stack>

      <Stack gap="sm">
        <Fact
          icon={<IconClock size={16} stroke={1.7} />}
          label={t("time")}
          value={tCard("schedule", {
            day: tDay(match.day),
            start: match.start,
            end: match.end,
          })}
        />
        <Fact
          icon={<IconMapPin size={16} stroke={1.7} />}
          label={t("place")}
          value={match.venue}
        />
        <Fact
          icon={<IconUsers size={16} stroke={1.7} />}
          label={t("spots")}
          value={full ? tCard("full") : tCard("spotsLeft", { count: left })}
        />
        <Fact
          icon={<IconTrophy size={16} stroke={1.7} />}
          label={t("level")}
          value={
            <LevelRange
              match={match}
              labels={levelLabels}
              allLabel={tFeed("allLevels")}
            />
          }
        />
      </Stack>

      <Group gap="sm" wrap="nowrap" align="center">
        <ThemeIcon variant="light" radius="xl" size="md" aria-hidden>
          <IconCoin size={16} stroke={1.7} />
        </ThemeIcon>
        <Group gap="xs">
          <Text size="sm" fw={600}>
            {tCard("price", { amount: match.priceAmount })}
          </Text>
          {match.guestOk && (
            <Text size="sm" c="dimmed">
              {t("guestOk")}
            </Text>
          )}
        </Group>
      </Group>

      {match.note && (
        <Stack gap={4}>
          <Text size="sm" fw={600}>
            {t("noteLabel")}
          </Text>
          <Text size="sm">{match.note}</Text>
        </Stack>
      )}

      <Stack gap="sm">
        <Group justify="space-between" align="center">
          <Stack gap={2}>
            <MatchCardHost
              displayName={match.hostName}
              initials={match.hostInitials}
              hostedByLabel={tCard("hostedBy", { name: match.hostName })}
            />
            <Text size="sm" c="dimmed">
              {t("hostMatches", { count: match.hostMatchCount })}
            </Text>
            <Anchor href={`/people/${match.hostId}`} size="sm">
              {t("hostProfile")}
            </Anchor>
          </Stack>
          <Button
            variant={isFollowing ? "filled" : "default"}
            leftSection={<IconUserPlus size={16} stroke={1.8} />}
            aria-pressed={isFollowing}
            data-testid="match-follow"
            disabled={viewerPending}
            onClick={() => {
              if (!emailVerified) {
                setGateOpen(true);
                return;
              }
              void client
                .setFollowing(match.hostId, !isFollowing)
                .then((next) => {
                  setFollowing(next);
                });
            }}
          >
            {isFollowing ? t("following") : t("follow")}
          </Button>
        </Group>
        {hostReputation?.(match.hostId)}
      </Stack>

      <MatchRoster match={match} levelLabels={levelLabels} now={clock} />

      {postMatchRating?.(match, clock)}

      <Group>
        <Button
          variant="default"
          leftSection={<IconShare size={16} stroke={1.7} />}
          onClick={() => void share()}
        >
          {tRoster("share")}
        </Button>
        {shareNote && (
          <Text role="status" size="sm">
            {shareNote}
          </Text>
        )}
      </Group>

      {joined ? (
        <Text role="status" fw={600} data-testid="match-joined">
          {t("joined")}
        </Text>
      ) : waitlisted || client.isWaitlisted(match.id, "p-you") ? (
        <Text role="status" fw={600} data-testid="match-waitlisted">
          {t("waitlisted")}
        </Text>
      ) : full ? (
        <Button
          leftSection={<IconUserSearch size={16} stroke={1.8} />}
          data-testid="match-join-waitlist"
          onClick={() => {
            void client.addWaitlist(match.id, "p-you").then(() => {
              setWaitlisted(true);
            });
          }}
        >
          {t("waitlist")}
        </Button>
      ) : (
        renderJoin?.({
          matchId: match.id,
          joinLabel: t("join"),
          triggerTestId: "match-join",
          onJoined: () => handleJoined(match),
          onNavigateFeed: () => {
            router.push("/");
          },
        })
      )}

      {match.guestOk && !full && (
        <Button
          variant="subtle"
          leftSection={<IconLogin size={16} stroke={1.7} />}
          data-testid="guest-join-open"
          onClick={() => {
            setGuestSession((session) => session + 1);
            setGuestOpen(true);
          }}
        >
          {tGuest("title")}
        </Button>
      )}

      <GuestJoinSheet
        key={guestSession}
        match={match}
        opened={guestOpen}
        onClose={() => setGuestOpen(false)}
      />

      <BottomSheet
        opened={gateOpen}
        onClose={() => setGateOpen(false)}
        title={t("gateTitle")}
        closeLabel={tCommon("close")}
      >
        <Stack gap="md">
          <Text size="sm">{t("gateBody")}</Text>
          <Button component="a" href="/auth">
            {t("gateCta")}
          </Button>
        </Stack>
      </BottomSheet>
    </BrowsePage>
  );
}

function Fact({
  label,
  value,
  icon,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <Group gap="sm" align="flex-start" wrap="nowrap">
      {icon && (
        <ThemeIcon variant="light" radius="xl" size="md">
          {icon}
        </ThemeIcon>
      )}
      <Stack gap={2}>
        <Text size="xs" c="dimmed">
          {label}
        </Text>
        {typeof value === "string" ? <Text size="sm">{value}</Text> : value}
      </Stack>
    </Group>
  );
}

function LevelRange({
  match,
  labels,
  allLabel,
}: {
  match: SmashMatch;
  labels: Record<LevelId, string>;
  allLabel: string;
}) {
  if (match.levelMin == null && match.levelMax == null) {
    return <Text size="sm">{allLabel}</Text>;
  }
  return (
    <Group gap="xs">
      {match.levelMin && (
        <LevelBadge level={match.levelMin} label={labels[match.levelMin]} />
      )}
      {match.levelMax && match.levelMax !== match.levelMin && (
        <LevelBadge level={match.levelMax} label={labels[match.levelMax]} />
      )}
    </Group>
  );
}
