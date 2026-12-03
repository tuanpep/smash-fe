import type { HostRatingPrompt } from "./types";

/** Same window as host mark-absent (Spec A10). */
export const RATING_WINDOW_MS = 48 * 60 * 60 * 1000;

export type RatingMatchSlice = {
  id: string;
  hostId: string;
  hostName: string;
  venue: string;
  endsAt: string;
  players: Array<{
    id: string;
    isYou: boolean;
    isGuest: boolean;
  }>;
};

/**
 * Player → host rating prompt when the signed-in member played,
 * the match ended within 48h, and they have not submitted or skipped.
 */
export function hostRatingPromptFor(
  match: RatingMatchSlice,
  options: {
    meUserId: string | null;
    alreadyRated: boolean;
    skipped: boolean;
    now: number;
  },
): HostRatingPrompt | null {
  const { meUserId, alreadyRated, skipped, now } = options;
  if (!meUserId || alreadyRated || skipped) {
    return null;
  }
  if (match.hostId === meUserId) {
    return null;
  }

  const end = Date.parse(match.endsAt);
  if (Number.isNaN(end) || now < end || now > end + RATING_WINDOW_MS) {
    return null;
  }

  const me = match.players.find(
    (player) => player.id === meUserId || player.isYou,
  );
  if (!me || me.isGuest) {
    return null;
  }

  return {
    matchId: match.id,
    hostId: match.hostId,
    hostName: match.hostName,
    venue: match.venue,
    endsAt: match.endsAt,
  };
}

export function ratingWindowClosesAt(endsAt: string): number {
  return Date.parse(endsAt) + RATING_WINDOW_MS;
}
