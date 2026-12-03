import type {
  HostConductTags,
  LevelFitRates,
  MatchRatingSubmission,
  PlayerConductTags,
  PublicRatingSummary,
  TagRate,
  TagRates,
} from "./types";

/** Public summary needs enough sessions from enough distinct people. */
export const MIN_RATED_MATCHES = 3;
export const MIN_DISTINCT_RATERS = 2;

function emptyRates(): TagRates {
  return {
    onTime: null,
    fair: null,
    courtAsPosted: null,
    levelFit: null,
  };
}

function asHostTags(
  tags: MatchRatingSubmission["tags"],
): HostConductTags | null {
  if (!("courtAsPosted" in tags)) {
    return null;
  }
  return tags;
}

function asPlayerTags(
  tags: MatchRatingSubmission["tags"],
): PlayerConductTags | null {
  if (!("levelFit" in tags) || "courtAsPosted" in tags) {
    return null;
  }
  return tags;
}

function bumpBool(rate: TagRate | null, value: boolean): TagRate {
  const next = rate ?? { yes: 0, total: 0 };
  return {
    yes: next.yes + (value ? 1 : 0),
    total: next.total + 1,
  };
}

function bumpLevelFit(
  rates: LevelFitRates | null,
  fit: PlayerConductTags["levelFit"],
): LevelFitRates | null {
  if (fit == null) {
    return rates;
  }
  const next = rates ?? {
    asPosted: 0,
    stronger: 0,
    weaker: 0,
    total: 0,
  };
  return {
    asPosted: next.asPosted + (fit === "as_posted" ? 1 : 0),
    stronger: next.stronger + (fit === "stronger" ? 1 : 0),
    weaker: next.weaker + (fit === "weaker" ? 1 : 0),
    total: next.total + 1,
  };
}

/**
 * Aggregate submissions about one subject into a public summary.
 * Blind until the caller filters the window; this only counts rows.
 */
export function summarizeRatings(
  submissions: MatchRatingSubmission[],
): PublicRatingSummary {
  const aboutSubject = submissions;
  const matchIds = new Set(aboutSubject.map((row) => row.matchId));
  const raters = new Set(aboutSubject.map((row) => row.raterId));
  const ratedMatchCount = matchIds.size;

  if (
    ratedMatchCount < MIN_RATED_MATCHES ||
    raters.size < MIN_DISTINCT_RATERS
  ) {
    return { status: "insufficient", ratedMatchCount };
  }

  const rates = emptyRates();
  for (const row of aboutSubject) {
    const host = asHostTags(row.tags);
    if (host) {
      rates.onTime = bumpBool(rates.onTime, host.onTime);
      rates.fair = bumpBool(rates.fair, host.fair);
      rates.courtAsPosted = bumpBool(rates.courtAsPosted, host.courtAsPosted);
      continue;
    }
    const player = asPlayerTags(row.tags);
    if (player) {
      rates.onTime = bumpBool(rates.onTime, player.onTime);
      rates.fair = bumpBool(rates.fair, player.fair);
      rates.levelFit = bumpLevelFit(rates.levelFit, player.levelFit);
    }
  }

  return { status: "ready", ratedMatchCount, rates };
}

export function formatTagRate(rate: TagRate): string {
  return `${rate.yes}/${rate.total}`;
}
