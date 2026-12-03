import type { LevelId } from "@/lib/theme/smash-tokens";

import {
  hasLevelRange,
  isLevelInRange,
  resolveLevelRange,
} from "@/lib/theme/level-range";
import { isSkipped, type SkipMemoryEntry } from "./skip-memory";

export type PromptAction = "join_match" | "create_match";

export type RequirementReason =
  "match_has_level_range" | "level_mismatch" | "host_intro";

export type Requirement = {
  field: "level" | "host_intro";
  enforcement: "suggested";
  reason: RequirementReason;
  details?: {
    mine?: LevelId;
    range?: [LevelId, LevelId];
  };
};

export type RequirementsResult = {
  action: PromptAction;
  requirements: Requirement[];
};

export type MatchLevelBounds = {
  levelMin: LevelId | null;
  levelMax: LevelId | null;
};

export type JoinPreflightInput = {
  userLevel: LevelId | null;
  match: MatchLevelBounds;
  levelSkip: SkipMemoryEntry | null;
  now?: number;
};

/**
 * Client-side mirror of GET /v1/me/requirements?action=join_match.
 * Level is always suggested (never required) in Phase 1.
 */
export function evaluateJoinRequirements(
  input: JoinPreflightInput,
): RequirementsResult {
  const now = input.now ?? Date.now();
  const { levelMin, levelMax } = input.match;

  if (!hasLevelRange(levelMin, levelMax)) {
    return { action: "join_match", requirements: [] };
  }

  const range = resolveLevelRange(levelMin, levelMax);
  if (!range) {
    return { action: "join_match", requirements: [] };
  }

  if (input.userLevel === null) {
    if (isSkipped(input.levelSkip, now)) {
      return { action: "join_match", requirements: [] };
    }
    return {
      action: "join_match",
      requirements: [
        {
          field: "level",
          enforcement: "suggested",
          reason: "match_has_level_range",
          details: { range },
        },
      ],
    };
  }

  if (!isLevelInRange(input.userLevel, levelMin, levelMax)) {
    return {
      action: "join_match",
      requirements: [
        {
          field: "level",
          enforcement: "suggested",
          reason: "level_mismatch",
          details: { mine: input.userLevel, range },
        },
      ],
    };
  }

  return { action: "join_match", requirements: [] };
}

export type CreateMatchPreflightInput = {
  hostIntroSkip: SkipMemoryEntry | null;
  now?: number;
};

export function evaluateCreateMatchRequirements(
  input: CreateMatchPreflightInput,
): RequirementsResult {
  const now = input.now ?? Date.now();
  if (isSkipped(input.hostIntroSkip, now)) {
    return { action: "create_match", requirements: [] };
  }
  return {
    action: "create_match",
    requirements: [
      {
        field: "host_intro",
        enforcement: "suggested",
        reason: "host_intro",
      },
    ],
  };
}

export type LevelFlag = "none" | "not_set" | "outside_range";

export function levelFlagForJoin(
  userLevel: LevelId | null,
  match: MatchLevelBounds,
): LevelFlag {
  if (!hasLevelRange(match.levelMin, match.levelMax)) {
    return "none";
  }
  if (userLevel === null) {
    return "not_set";
  }
  if (!isLevelInRange(userLevel, match.levelMin, match.levelMax)) {
    return "outside_range";
  }
  return "none";
}
