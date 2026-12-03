import type { LevelId } from "@/lib/theme/smash-tokens";

export type MatchDay = "tonight" | "tomorrow" | "sat";

export type MatchPlayer = {
  id: string;
  displayName: string;
  initials: string;
  level: LevelId | null;
  isGuest: boolean;
  isYou: boolean;
  email: string | null;
  verified: boolean;
  outsideRange: boolean;
};

export type SmashMatch = {
  id: string;
  venue: string;
  areaCode: string;
  day: MatchDay;
  start: string;
  end: string;
  /** ISO timestamp for join/cancel and email-visibility rules. */
  startsAt: string;
  endsAt: string;
  priceAmount: string;
  spotsTotal: number;
  hostId: string;
  hostName: string;
  hostInitials: string;
  hostMatchCount: number;
  note: string | null;
  guestOk: boolean;
  levelMin: LevelId | null;
  levelMax: LevelId | null;
  players: MatchPlayer[];
};

export type MatchListFilter = {
  /** Area code, or `all`. */
  area: string;
  /** LevelId, or `all`. */
  level: string;
  /** When true, only matches from followed hosts. */
  followingOnly?: boolean;
};

export type MyMatchesTab = "upcoming" | "hosted" | "past";

export type CreateMatchInput = {
  venue: string;
  areaCode: string;
  day: MatchDay;
  start: string;
  end: string;
  priceAmount: string;
  spotsTotal: number;
  levelMin: LevelId | null;
  levelMax: LevelId | null;
  note: string | null;
  guestOk: boolean;
};

export type RsvpStatus = "none" | "joined" | "full" | "waitlisted";

export function spotsLeft(match: SmashMatch): number {
  return Math.max(0, match.spotsTotal - match.players.length);
}

export function isMatchFull(match: SmashMatch): boolean {
  return spotsLeft(match) <= 0;
}
