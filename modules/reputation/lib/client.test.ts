import { describe, expect, test } from "vitest";

import { createFakeReputationClient } from "./client";

describe("createFakeReputationClient", () => {
  test("seeds host-an with a public rating summary", async () => {
    const client = createFakeReputationClient();
    const snap = await client.getReputation("host-an");
    expect(snap.reliability.attended).toBe(11);
    expect(snap.rating.status).toBe("ready");
  });

  test("records a host rating and skip", async () => {
    const client = createFakeReputationClient({ submissions: [] });
    await client.submitHostRating({
      matchId: "m-q1-recent",
      raterId: "user_fake_1",
      hostId: "host-an",
      tags: { onTime: true, courtAsPosted: true, fair: false },
    });
    expect(client.hasRatedHost("m-q1-recent", "user_fake_1")).toBe(true);

    await client.skipHostRating("m-other", "user_fake_1");
    expect(client.hasSkippedHost("m-other", "user_fake_1")).toBe(true);
  });

  test("keeps a new user under the public threshold", async () => {
    const client = createFakeReputationClient({ submissions: [] });
    const snap = await client.getReputation("user_fake_1");
    expect(snap.rating).toEqual({
      status: "insufficient",
      ratedMatchCount: 0,
    });
  });
});
