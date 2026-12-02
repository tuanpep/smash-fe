import { describe, expect, test } from "vitest";

import { createFakePromptsClient } from "./client";
import { createJoinFlowController } from "./lib/join-flow";
import { PROMPT_SNOOZE_MS } from "./lib/skip-memory";

const openMatch = {
  id: "match-open",
  levelMin: null,
  levelMax: null,
};

const rangeMatch = {
  id: "match-range",
  levelMin: "k" as const,
  levelMax: "pro" as const,
};

describe("join prompt preflight", () => {
  test("an open-level match joins with no sheet", async () => {
    const client = createFakePromptsClient({
      profile: { level: null },
      matches: [openMatch],
    });
    const flow = createJoinFlowController(client);

    const state = await flow.requestJoin(openMatch.id);

    expect(state).toEqual({
      status: "joined",
      matchId: openMatch.id,
      levelFlag: "none",
    });
    expect(client.joins).toEqual([
      { matchId: openMatch.id, levelFlag: "none", level: null },
    ]);
  });

  test("a level-range match with no level opens the level sheet", async () => {
    const client = createFakePromptsClient({
      profile: { level: null },
      matches: [rangeMatch],
    });
    const flow = createJoinFlowController(client);

    const state = await flow.requestJoin(rangeMatch.id);

    expect(state.status).toBe("sheet");
    if (state.status === "sheet") {
      expect(state.sheet).toBe("level");
      expect(state.requirement.reason).toBe("match_has_level_range");
    }
    expect(client.joins).toHaveLength(0);
  });

  test("Save and join stores the level then joins", async () => {
    const client = createFakePromptsClient({
      profile: { level: null },
      matches: [rangeMatch],
    });
    const flow = createJoinFlowController(client);

    await flow.requestJoin(rangeMatch.id);
    const state = await flow.saveAndJoin("k");

    expect(state).toEqual({
      status: "joined",
      matchId: rangeMatch.id,
      levelFlag: "none",
    });
    expect((await client.getProfile()).level).toBe("k");
    expect(client.joins[0]).toEqual({
      matchId: rangeMatch.id,
      levelFlag: "none",
      level: "k",
    });
  });

  test("Skip and join joins without a level and snoozes 7 days", async () => {
    let now = 1_700_000_000_000;
    const client = createFakePromptsClient({
      profile: { level: null },
      matches: [rangeMatch, { ...rangeMatch, id: "match-range-2" }],
      now: () => now,
    });
    const flow = createJoinFlowController(client);

    await flow.requestJoin(rangeMatch.id);
    const skipped = await flow.skipAndJoin();

    expect(skipped).toEqual({
      status: "joined",
      matchId: rangeMatch.id,
      levelFlag: "not_set",
    });
    expect((await client.getProfile()).level).toBeNull();
    expect(client.getSkip("level")?.until).toBe(now + PROMPT_SNOOZE_MS);

    const again = await flow.requestJoin("match-range-2");
    expect(again.status).toBe("joined");
    if (again.status === "joined") {
      expect(again.levelFlag).toBe("not_set");
    }

    now = now + PROMPT_SNOOZE_MS + 1;
    const afterSnooze = createJoinFlowController(client);
    const reopened = await afterSnooze.requestJoin("match-range-2");
    expect(reopened.status).toBe("sheet");
  });

  test("a level outside the range opens the mismatch sheet and Join anyway joins", async () => {
    const client = createFakePromptsClient({
      profile: { level: "tb" },
      matches: [rangeMatch],
    });
    const flow = createJoinFlowController(client);

    const sheet = await flow.requestJoin(rangeMatch.id);
    expect(sheet.status).toBe("sheet");
    if (sheet.status === "sheet" && sheet.sheet === "mismatch") {
      expect(sheet.mine).toBe("tb");
      expect(sheet.range).toEqual(["k", "pro"]);
    } else {
      expect.fail("expected mismatch sheet");
    }

    const joined = await flow.joinAnyway();
    expect(joined).toEqual({
      status: "joined",
      matchId: rangeMatch.id,
      levelFlag: "outside_range",
    });
  });

  test("Change my level from mismatch opens the level sheet", async () => {
    const client = createFakePromptsClient({
      profile: { level: "tb" },
      matches: [rangeMatch],
    });
    const flow = createJoinFlowController(client);

    await flow.requestJoin(rangeMatch.id);
    const next = flow.changeLevel();
    expect(next.status).toBe("sheet");
    if (next.status === "sheet") {
      expect(next.sheet).toBe("level");
    }
  });

  test("Browse other matches returns to the feed", async () => {
    const client = createFakePromptsClient({
      profile: { level: "tb" },
      matches: [rangeMatch],
    });
    const flow = createJoinFlowController(client);

    await flow.requestJoin(rangeMatch.id);
    expect(flow.browseOtherMatches()).toEqual({
      status: "navigating",
      to: "feed",
    });
  });

  test("dismissing a sheet returns to idle without joining", async () => {
    const client = createFakePromptsClient({
      profile: { level: null },
      matches: [rangeMatch],
    });
    const flow = createJoinFlowController(client);

    await flow.requestJoin(rangeMatch.id);
    expect(flow.dismissSheet()).toEqual({ status: "idle" });
    expect(client.joins).toHaveLength(0);
  });
});
