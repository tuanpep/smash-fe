import type { LevelId } from "@/modules/ui/theme/smash-tokens";

import {
  evaluateCreateMatchRequirements,
  evaluateJoinRequirements,
  levelFlagForJoin,
  type LevelFlag,
  type MatchLevelBounds,
  type PromptAction,
  type RequirementsResult,
} from "./lib/requirements";
import {
  permanentUntil,
  PROMPT_SNOOZE_MS,
  snoozeUntil,
  type PromptField,
  type SkipMemoryEntry,
} from "./lib/skip-memory";

export type PromptProfile = {
  userId: string;
  level: LevelId | null;
  intent: "host" | "player" | "both" | null;
  areaCode: string | null;
  displayName: string | null;
};

export type PromptMatch = {
  id: string;
} & MatchLevelBounds;

export type JoinMatchResult =
  | {
      ok: true;
      matchId: string;
      levelFlag: LevelFlag;
    }
  | {
      ok: false;
      error: "match_full" | "already_joined" | "network_error";
    };

export type PatchProfileInput = {
  level?: LevelId | null;
  intent?: "host" | "player" | "both" | null;
  areaCode?: string | null;
  displayName?: string | null;
};

export type GetRequirementsInput = {
  action: PromptAction;
  matchId?: string;
};

/**
 * Typed surface for progressive-profile prompts. smash-api adapters land later;
 * tests and UI use {@link createFakePromptsClient}.
 */
export type PromptsClient = {
  getProfile(): Promise<PromptProfile>;
  getMatch(matchId: string): Promise<PromptMatch | null>;
  getRequirements(input: GetRequirementsInput): Promise<RequirementsResult>;
  patchProfile(input: PatchProfileInput): Promise<PromptProfile>;
  dismissPrompt(field: PromptField): Promise<void>;
  joinMatch(matchId: string): Promise<JoinMatchResult>;
};

export type JoinErrorCode = Extract<JoinMatchResult, { ok: false }>["error"];

export type FakePromptsClientOptions = {
  profile?: Partial<PromptProfile>;
  matches?: PromptMatch[];
  now?: () => number;
  snoozeMs?: number;
  /** Artificial latency for joinMatch (tests double-tap / in-flight). */
  joinDelayMs?: number;
  /** Force the next joinMatch result(s) to fail with this error. */
  joinError?: JoinErrorCode | null;
};

export type FakePromptsClient = PromptsClient & {
  setProfile(profile: Partial<PromptProfile>): void;
  setMatches(matches: PromptMatch[]): void;
  setJoinError(error: JoinErrorCode | null): void;
  getSkip(field: PromptField): SkipMemoryEntry | null;
  /** Joins recorded by the fake adapter (test helper). */
  joins: Array<{
    matchId: string;
    levelFlag: LevelFlag;
    level: LevelId | null;
  }>;
  /** Whether create-match host intro was consumed. */
  hostIntroSeen: boolean;
};

function delay(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function createFakePromptsClient(
  options: FakePromptsClientOptions = {},
): FakePromptsClient {
  const now = options.now ?? (() => Date.now());
  const snoozeMs = options.snoozeMs ?? PROMPT_SNOOZE_MS;
  const joinDelayMs = options.joinDelayMs ?? 0;
  let joinError: JoinErrorCode | null = options.joinError ?? null;

  let profile: PromptProfile = {
    userId: options.profile?.userId ?? "user_1",
    level: options.profile?.level ?? null,
    intent: options.profile?.intent ?? null,
    areaCode: options.profile?.areaCode ?? null,
    displayName: options.profile?.displayName ?? null,
  };

  let matches = new Map<string, PromptMatch>(
    (options.matches ?? []).map((match) => [match.id, match]),
  );

  const skips = new Map<PromptField, SkipMemoryEntry>();
  const joins: FakePromptsClient["joins"] = [];

  const client: FakePromptsClient = {
    joins,
    get hostIntroSeen() {
      return skips.has("host_intro");
    },

    setProfile(next) {
      profile = { ...profile, ...next };
    },

    setMatches(next) {
      matches = new Map(next.map((match) => [match.id, match]));
    },

    setJoinError(error) {
      joinError = error;
    },

    getSkip(field) {
      return skips.get(field) ?? null;
    },

    async getProfile() {
      return { ...profile };
    },

    async getMatch(matchId) {
      return matches.get(matchId) ?? null;
    },

    async getRequirements(input) {
      if (input.action === "create_match") {
        return evaluateCreateMatchRequirements({
          hostIntroSkip: skips.get("host_intro") ?? null,
          now: now(),
        });
      }

      if (!input.matchId) {
        return { action: "join_match", requirements: [] };
      }
      const match = matches.get(input.matchId);
      if (!match) {
        return { action: "join_match", requirements: [] };
      }

      return evaluateJoinRequirements({
        userLevel: profile.level,
        match: { levelMin: match.levelMin, levelMax: match.levelMax },
        levelSkip: skips.get("level") ?? null,
        now: now(),
      });
    },

    async patchProfile(input) {
      if ("level" in input) {
        profile = { ...profile, level: input.level ?? null };
      }
      if ("intent" in input) {
        profile = { ...profile, intent: input.intent ?? null };
      }
      if ("areaCode" in input) {
        profile = { ...profile, areaCode: input.areaCode ?? null };
      }
      if ("displayName" in input) {
        profile = { ...profile, displayName: input.displayName ?? null };
      }
      return { ...profile };
    },

    async dismissPrompt(field) {
      const until =
        field === "host_intro"
          ? permanentUntil()
          : snoozeUntil(now(), snoozeMs);
      skips.set(field, { field, until });
    },

    async joinMatch(matchId) {
      await delay(joinDelayMs);
      const match = matches.get(matchId);
      if (!match) {
        return { ok: false, error: "network_error" };
      }
      if (joinError) {
        const error = joinError;
        return { ok: false, error };
      }
      const levelFlag = levelFlagForJoin(profile.level, match);
      joins.push({ matchId, levelFlag, level: profile.level });
      return { ok: true, matchId, levelFlag };
    },
  };

  return client;
}
