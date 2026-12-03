import { isLevelId, isLevelInRange } from "@/lib/theme/level-range";

import type { MatchListFilter, SmashMatch } from "./types";

export function matchMatchesFilter(
  match: SmashMatch,
  filter: MatchListFilter,
): boolean {
  if (filter.area !== "all" && match.areaCode !== filter.area) {
    return false;
  }

  if (filter.level === "all") {
    return true;
  }

  if (!isLevelId(filter.level)) {
    return true;
  }

  return isLevelInRange(filter.level, match.levelMin, match.levelMax);
}

export function filterMatches(
  matches: readonly SmashMatch[],
  filter: MatchListFilter,
): SmashMatch[] {
  return matches
    .filter((match) => matchMatchesFilter(match, filter))
    .slice()
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}
