/** Spec §11 Phase 4 — counts only, no match names. */
export type ReliabilityCounts = {
  attended: number;
  absent: number;
  lateCancels: number;
};

export type LevelFit = "as_posted" | "stronger" | "weaker";

/** Player → host tags after a completed match. */
export type HostConductTags = {
  onTime: boolean;
  courtAsPosted: boolean;
  fair: boolean;
};

/** Host → player tags (stored for later; sheet v1 focuses on host). */
export type PlayerConductTags = {
  onTime: boolean;
  levelFit: LevelFit | null;
  fair: boolean;
};

export type RatingRole = "rating_host" | "rating_player";

export type MatchRatingSubmission = {
  matchId: string;
  raterId: string;
  subjectId: string;
  role: RatingRole;
  tags: HostConductTags | PlayerConductTags;
  submittedAt: string;
};

export type TagRate = {
  yes: number;
  total: number;
};

export type LevelFitRates = {
  asPosted: number;
  stronger: number;
  weaker: number;
  total: number;
};

export type TagRates = {
  onTime: TagRate | null;
  fair: TagRate | null;
  courtAsPosted: TagRate | null;
  levelFit: LevelFitRates | null;
};

export type PublicRatingSummary =
  | { status: "insufficient"; ratedMatchCount: number }
  | { status: "ready"; ratedMatchCount: number; rates: TagRates };

export type ReputationSnapshot = {
  userId: string;
  reliability: ReliabilityCounts;
  rating: PublicRatingSummary;
};

/** Prompt for the signed-in user to rate the host of a completed match. */
export type HostRatingPrompt = {
  matchId: string;
  hostId: string;
  hostName: string;
  venue: string;
  endsAt: string;
};

export const emptyReliability = (): ReliabilityCounts => ({
  attended: 0,
  absent: 0,
  lateCancels: 0,
});

export const emptyHostTags = (): HostConductTags => ({
  onTime: false,
  courtAsPosted: false,
  fair: false,
});
