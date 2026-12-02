import type { LevelId } from "@/modules/ui/theme/smash-tokens";

import type { JoinMatchResult, PromptMatch, PromptsClient } from "../client";

import type { LevelFlag, Requirement } from "./requirements";

export type JoinFlowState =
  | { status: "idle" }
  | { status: "checking" }
  | {
      status: "sheet";
      sheet: "level";
      match: PromptMatch;
      requirement: Requirement;
    }
  | {
      status: "sheet";
      sheet: "mismatch";
      match: PromptMatch;
      requirement: Requirement;
      mine: LevelId;
      range: [LevelId, LevelId];
    }
  | {
      status: "joined";
      matchId: string;
      levelFlag: LevelFlag;
    }
  | {
      status: "navigating";
      to: "feed" | "change_level";
    }
  | {
      status: "error";
      error: string;
    };

export type JoinFlowEvent =
  | { type: "request_join"; matchId: string }
  | { type: "save_and_join"; level: LevelId }
  | { type: "skip_and_join" }
  | { type: "join_anyway" }
  | { type: "change_level" }
  | { type: "browse_other_matches" }
  | { type: "dismiss_sheet" };

/**
 * Pure reducer for the join + JIT prompt flow. UI and tests drive it with
 * {@link createJoinFlowController}.
 */
export function reduceJoinFlow(
  state: JoinFlowState,
  event: JoinFlowEvent,
): JoinFlowState {
  switch (event.type) {
    case "request_join":
      return { status: "checking" };
    case "dismiss_sheet":
      return { status: "idle" };
    case "browse_other_matches":
      return { status: "navigating", to: "feed" };
    case "change_level":
      if (state.status === "sheet" && state.sheet === "mismatch") {
        return {
          status: "sheet",
          sheet: "level",
          match: state.match,
          requirement: {
            field: "level",
            enforcement: "suggested",
            reason: "match_has_level_range",
            details: { range: state.range },
          },
        };
      }
      return { status: "navigating", to: "change_level" };
    case "save_and_join":
    case "skip_and_join":
    case "join_anyway":
      return { status: "checking" };
    default:
      return state;
  }
}

export type JoinFlowController = {
  getState(): JoinFlowState;
  requestJoin(matchId: string): Promise<JoinFlowState>;
  saveAndJoin(level: LevelId): Promise<JoinFlowState>;
  skipAndJoin(): Promise<JoinFlowState>;
  joinAnyway(): Promise<JoinFlowState>;
  changeLevel(): JoinFlowState;
  browseOtherMatches(): JoinFlowState;
  dismissSheet(): JoinFlowState;
};

export function createJoinFlowController(
  client: PromptsClient,
): JoinFlowController {
  let state: JoinFlowState = { status: "idle" };
  let activeMatch: PromptMatch | null = null;

  async function completeJoin(matchId: string): Promise<JoinFlowState> {
    const result: JoinMatchResult = await client.joinMatch(matchId);
    if (!result.ok) {
      state = { status: "error", error: result.error };
      return state;
    }
    state = {
      status: "joined",
      matchId: result.matchId,
      levelFlag: result.levelFlag,
    };
    return state;
  }

  async function openOrJoin(matchId: string): Promise<JoinFlowState> {
    state = { status: "checking" };
    const match = await client.getMatch(matchId);
    if (!match) {
      state = { status: "error", error: "network_error" };
      return state;
    }
    activeMatch = match;

    const requirements = await client.getRequirements({
      action: "join_match",
      matchId,
    });
    const requirement = requirements.requirements[0] ?? null;

    if (!requirement) {
      return completeJoin(matchId);
    }

    if (requirement.reason === "level_mismatch") {
      const mine = requirement.details?.mine;
      const range = requirement.details?.range;
      if (!mine || !range) {
        state = { status: "error", error: "network_error" };
        return state;
      }
      state = {
        status: "sheet",
        sheet: "mismatch",
        match,
        requirement,
        mine,
        range,
      };
      return state;
    }

    state = {
      status: "sheet",
      sheet: "level",
      match,
      requirement,
    };
    return state;
  }

  return {
    getState() {
      return state;
    },

    requestJoin(matchId) {
      return openOrJoin(matchId);
    },

    async saveAndJoin(level) {
      if (!activeMatch) {
        state = { status: "error", error: "network_error" };
        return state;
      }
      await client.patchProfile({ level });
      return completeJoin(activeMatch.id);
    },

    async skipAndJoin() {
      if (!activeMatch) {
        state = { status: "error", error: "network_error" };
        return state;
      }
      await client.dismissPrompt("level");
      return completeJoin(activeMatch.id);
    },

    async joinAnyway() {
      if (!activeMatch) {
        state = { status: "error", error: "network_error" };
        return state;
      }
      return completeJoin(activeMatch.id);
    },

    changeLevel() {
      state = reduceJoinFlow(state, { type: "change_level" });
      return state;
    },

    browseOtherMatches() {
      state = { status: "navigating", to: "feed" };
      activeMatch = null;
      return state;
    },

    dismissSheet() {
      state = { status: "idle" };
      return state;
    },
  };
}
