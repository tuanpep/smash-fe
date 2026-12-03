import { describe, expect, test } from "vitest";

import {
  MIN_DISTINCT_RATERS,
  MIN_RATED_MATCHES,
  summarizeRatings,
} from "./summary";
import type { MatchRatingSubmission } from "./types";

function hostRating(
  partial: Pick<MatchRatingSubmission, "matchId" | "raterId"> &
    Partial<MatchRatingSubmission>,
): MatchRatingSubmission {
  return {
    subjectId: "host-1",
    role: "rating_host",
    tags: { onTime: true, courtAsPosted: true, fair: true },
    submittedAt: "2026-01-01T00:00:00.000Z",
    ...partial,
  };
}

describe("summarizeRatings", () => {
  test("stays insufficient below the match and rater floors", () => {
    const oneRater = [
      hostRating({ matchId: "m1", raterId: "a" }),
      hostRating({ matchId: "m2", raterId: "a" }),
      hostRating({ matchId: "m3", raterId: "a" }),
    ];
    expect(summarizeRatings(oneRater)).toEqual({
      status: "insufficient",
      ratedMatchCount: 3,
    });
    expect(MIN_RATED_MATCHES).toBe(3);
    expect(MIN_DISTINCT_RATERS).toBe(2);
  });

  test("aggregates host tags once floors are met", () => {
    const rows = [
      hostRating({ matchId: "m1", raterId: "a" }),
      hostRating({
        matchId: "m2",
        raterId: "b",
        tags: { onTime: true, courtAsPosted: false, fair: true },
      }),
      hostRating({ matchId: "m3", raterId: "a" }),
    ];
    expect(summarizeRatings(rows)).toEqual({
      status: "ready",
      ratedMatchCount: 3,
      rates: {
        onTime: { yes: 3, total: 3 },
        fair: { yes: 3, total: 3 },
        courtAsPosted: { yes: 2, total: 3 },
        levelFit: null,
      },
    });
  });
});
