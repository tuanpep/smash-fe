import { initialsFromDisplayName } from "@/lib/display-name";

import type { MatchPlayer, SmashMatch } from "./types";

const HOUR = 60 * 60 * 1000;

function player(
  partial: Pick<MatchPlayer, "id" | "displayName"> & Partial<MatchPlayer>,
): MatchPlayer {
  return {
    initials: initialsFromDisplayName(partial.displayName),
    level: partial.level ?? null,
    isGuest: partial.isGuest ?? false,
    isYou: partial.isYou ?? false,
    email: partial.email ?? null,
    verified: partial.verified ?? false,
    outsideRange: partial.outsideRange ?? false,
    ...partial,
    displayName: partial.displayName,
  };
}

export const SAMPLE_MATCH_ID = "m-q1-tonight";

/**
 * Demo catalogue until smash-api lists matches.
 * Times are relative to `now` so "tonight" and the 7-day email window stay true.
 */
export function createFixtureMatches(now = Date.now()): SmashMatch[] {
  const tonightStart = now + 4 * HOUR;
  const tonightEnd = tonightStart + 2 * HOUR;
  const tomorrowStart = now + 26 * HOUR;
  const tomorrowEnd = tomorrowStart + 2 * HOUR;
  const satStart = now + 3 * 24 * HOUR;
  const satEnd = satStart + 2 * HOUR;
  const pastEnd = now - 10 * 24 * HOUR;
  const pastStart = pastEnd - 2 * HOUR;
  const recentEnd = now - 2 * HOUR;
  const recentStart = recentEnd - 2 * HOUR;

  return [
    {
      id: SAMPLE_MATCH_ID,
      venue: "Nhà thi đấu Quận 1",
      areaCode: "hcm-q1",
      day: "tonight",
      start: "19:00",
      end: "21:00",
      startsAt: new Date(tonightStart).toISOString(),
      endsAt: new Date(tonightEnd).toISOString(),
      priceAmount: "80.000đ",
      spotsTotal: 8,
      hostId: "host-an",
      hostName: "An Nguyen",
      hostInitials: initialsFromDisplayName("An Nguyen"),
      hostMatchCount: 12,
      note: "Bring your own grip tape. Court 2.",
      guestOk: true,
      levelMin: "tb",
      levelMax: "tbPlus",
      players: [
        player({
          id: "p-you",
          displayName: "Minh Anh",
          level: "tb",
          isYou: true,
          verified: true,
        }),
        player({
          id: "p-lan",
          displayName: "Lan Pham",
          level: "y",
          isGuest: true,
          email: "lan@example.com",
          verified: true,
          outsideRange: true,
        }),
        player({
          id: "p-huy",
          displayName: "Huy Tran",
        }),
      ],
    },
    {
      id: "m-hk-tomorrow",
      venue: "Cung thể thao Hoàn Kiếm",
      areaCode: "hn-hk",
      day: "tomorrow",
      start: "20:00",
      end: "22:00",
      startsAt: new Date(tomorrowStart).toISOString(),
      endsAt: new Date(tomorrowEnd).toISOString(),
      priceAmount: "100.000đ",
      spotsTotal: 4,
      hostId: "host-mai",
      hostName: "Mai Le",
      hostInitials: initialsFromDisplayName("Mai Le"),
      hostMatchCount: 3,
      note: null,
      guestOk: false,
      levelMin: null,
      levelMax: null,
      players: [
        player({
          id: "p-a",
          displayName: "Quoc Bao",
          level: "k",
          verified: true,
        }),
        player({
          id: "p-b",
          displayName: "Thu Ha",
          level: "tb",
          verified: true,
        }),
        player({
          id: "p-c",
          displayName: "Duc Anh",
          level: "tbPlus",
          verified: true,
        }),
        player({
          id: "p-d",
          displayName: "Ngoc Lan",
          level: "kPlus",
          verified: true,
        }),
      ],
    },
    {
      id: "m-bt-sat",
      venue: "Sân Bình Thạnh",
      areaCode: "hcm-bt",
      day: "sat",
      start: "08:00",
      end: "10:00",
      startsAt: new Date(satStart).toISOString(),
      endsAt: new Date(satEnd).toISOString(),
      priceAmount: "70.000đ",
      spotsTotal: 6,
      hostId: "host-khoa",
      hostName: "Khoa Pham",
      hostInitials: initialsFromDisplayName("Khoa Pham"),
      hostMatchCount: 1,
      note: null,
      guestOk: true,
      levelMin: "k",
      levelMax: "pro",
      players: [],
    },
    {
      id: "m-q1-past",
      venue: "Sân cũ Quận 1",
      areaCode: "hcm-q1",
      day: "sat",
      start: "18:00",
      end: "20:00",
      startsAt: new Date(pastStart).toISOString(),
      endsAt: new Date(pastEnd).toISOString(),
      priceAmount: "80.000đ",
      spotsTotal: 4,
      hostId: "host-an",
      hostName: "An Nguyen",
      hostInitials: initialsFromDisplayName("An Nguyen"),
      hostMatchCount: 12,
      note: null,
      guestOk: true,
      levelMin: "tb",
      levelMax: "k",
      players: [
        player({
          id: "p-old-guest",
          displayName: "Old Guest",
          isGuest: true,
          email: "old@example.com",
          verified: true,
        }),
      ],
    },
    {
      id: "m-q1-recent",
      venue: "Nhà thi đấu Quận 1",
      areaCode: "hcm-q1",
      day: "tonight",
      start: "19:00",
      end: "21:00",
      startsAt: new Date(recentStart).toISOString(),
      endsAt: new Date(recentEnd).toISOString(),
      priceAmount: "80.000đ",
      spotsTotal: 4,
      hostId: "host-an",
      hostName: "An Nguyen",
      hostInitials: initialsFromDisplayName("An Nguyen"),
      hostMatchCount: 12,
      note: null,
      guestOk: true,
      levelMin: "tb",
      levelMax: "tbPlus",
      players: [
        player({
          id: "user_fake_1",
          displayName: "Minh Anh",
          level: "tb",
          isYou: true,
          verified: true,
        }),
        player({
          id: "p-recent-lan",
          displayName: "Lan Pham",
          level: "tb",
          verified: true,
        }),
      ],
    },
  ];
}
