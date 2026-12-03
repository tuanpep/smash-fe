import { summarizeRatings } from "./summary";
import {
  emptyReliability,
  type HostConductTags,
  type MatchRatingSubmission,
  type ReliabilityCounts,
  type ReputationSnapshot,
} from "./types";

export type SubmitHostRatingInput = {
  matchId: string;
  raterId: string;
  hostId: string;
  tags: HostConductTags;
};

export type ReputationClient = {
  getReputation(userId: string): Promise<ReputationSnapshot>;
  hasRatedHost(matchId: string, raterId: string): boolean;
  hasSkippedHost(matchId: string, raterId: string): boolean;
  submitHostRating(input: SubmitHostRatingInput): Promise<void>;
  skipHostRating(matchId: string, raterId: string): Promise<void>;
};

export type FakeReputationClientOptions = {
  reliabilityByUser?: Record<string, ReliabilityCounts>;
  submissions?: MatchRatingSubmission[];
  skipped?: Array<{ matchId: string; raterId: string }>;
};

export type FakeReputationClient = ReputationClient & {
  submissions: MatchRatingSubmission[];
  skippedKeys: Set<string>;
};

function skipKey(matchId: string, raterId: string): string {
  return `${matchId}:${raterId}`;
}

function delay(): Promise<void> {
  return Promise.resolve();
}

/**
 * In-memory adapter until smash-api reputation routes exist.
 * Seeded with a host who already crosses the public-summary threshold.
 */
export function createFakeReputationClient(
  options: FakeReputationClientOptions = {},
): FakeReputationClient {
  const reliabilityByUser = new Map<string, ReliabilityCounts>(
    Object.entries(options.reliabilityByUser ?? {}),
  );
  const submissions = [...(options.submissions ?? seedHostAnSubmissions())];
  const skippedKeys = new Set(
    (options.skipped ?? []).map((row) => skipKey(row.matchId, row.raterId)),
  );

  if (!reliabilityByUser.has("host-an")) {
    reliabilityByUser.set("host-an", {
      attended: 11,
      absent: 1,
      lateCancels: 0,
    });
  }

  const client: FakeReputationClient = {
    submissions,
    skippedKeys,

    async getReputation(userId) {
      await delay();
      const about = submissions.filter((row) => row.subjectId === userId);
      return {
        userId,
        reliability: reliabilityByUser.get(userId) ?? emptyReliability(),
        rating: summarizeRatings(about),
      };
    },

    hasRatedHost(matchId, raterId) {
      return submissions.some(
        (row) =>
          row.matchId === matchId &&
          row.raterId === raterId &&
          row.role === "rating_host",
      );
    },

    hasSkippedHost(matchId, raterId) {
      return skippedKeys.has(skipKey(matchId, raterId));
    },

    async submitHostRating(input) {
      await delay();
      const next: MatchRatingSubmission = {
        matchId: input.matchId,
        raterId: input.raterId,
        subjectId: input.hostId,
        role: "rating_host",
        tags: input.tags,
        submittedAt: new Date().toISOString(),
      };
      const index = submissions.findIndex(
        (row) =>
          row.matchId === input.matchId &&
          row.raterId === input.raterId &&
          row.role === "rating_host",
      );
      if (index >= 0) {
        submissions[index] = next;
      } else {
        submissions.push(next);
      }
      skippedKeys.delete(skipKey(input.matchId, input.raterId));
    },

    async skipHostRating(matchId, raterId) {
      await delay();
      skippedKeys.add(skipKey(matchId, raterId));
    },
  };

  return client;
}

/** Three matches, two raters — enough for a public host summary. */
function seedHostAnSubmissions(): MatchRatingSubmission[] {
  const base = {
    subjectId: "host-an",
    role: "rating_host" as const,
    tags: {
      onTime: true,
      courtAsPosted: true,
      fair: true,
    },
  };
  return [
    {
      ...base,
      matchId: "seed-1",
      raterId: "rater-a",
      submittedAt: "2026-01-01T12:00:00.000Z",
    },
    {
      ...base,
      matchId: "seed-2",
      raterId: "rater-b",
      tags: { onTime: true, courtAsPosted: false, fair: true },
      submittedAt: "2026-01-08T12:00:00.000Z",
    },
    {
      ...base,
      matchId: "seed-3",
      raterId: "rater-a",
      tags: { onTime: true, courtAsPosted: true, fair: true },
      submittedAt: "2026-01-15T12:00:00.000Z",
    },
  ];
}
