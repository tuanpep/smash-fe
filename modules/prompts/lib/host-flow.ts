import type { PromptsClient } from "../client";

export type HostFlowState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "sheet" }
  | { status: "continue" }
  | { status: "feed" };

export type HostFlowController = {
  getState(): HostFlowState;
  requestCreate(): Promise<HostFlowState>;
  continueAsHost(): Promise<HostFlowState>;
  notNow(): Promise<HostFlowState>;
  dismissSheet(): Promise<HostFlowState>;
};

/**
 * Host intro sheet: shows once before create-match. Continue sets intent=host;
 * Not now / dismiss returns to the feed and never shows again.
 */
export function createHostFlowController(
  client: PromptsClient,
): HostFlowController {
  let state: HostFlowState = { status: "idle" };

  async function markSeen(): Promise<void> {
    await client.dismissPrompt("host_intro");
  }

  return {
    getState() {
      return state;
    },

    async requestCreate() {
      state = { status: "checking" };
      const requirements = await client.getRequirements({
        action: "create_match",
      });
      if (requirements.requirements.length === 0) {
        state = { status: "continue" };
        return state;
      }
      state = { status: "sheet" };
      return state;
    },

    async continueAsHost() {
      await markSeen();
      await client.patchProfile({ intent: "host" });
      state = { status: "continue" };
      return state;
    },

    async notNow() {
      await markSeen();
      state = { status: "feed" };
      return state;
    },

    async dismissSheet() {
      await markSeen();
      state = { status: "feed" };
      return state;
    },
  };
}
