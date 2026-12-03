import { describe, expect, test } from "vitest";

import { initialsFromDisplayName } from "@/lib/display-name";

import { createFakeMatchClient } from "./client";
import { createFixtureMatches } from "./fixtures";

const now = Date.parse("2026-06-01T12:00:00.000Z");

describe("createFakeMatchClient", () => {
  test("lists matches for a filter and reads one match", async () => {
    const client = createFakeMatchClient({ now });
    const listed = await client.listMatches({ area: "hcm-q1", level: "all" });
    expect(listed.map((match) => match.id)).toEqual([
      "m-q1-past",
      "m-q1-recent",
      "m-q1-tonight",
    ]);
    const match = await client.getMatch("m-bt-sat");
    expect(match?.venue).toBe("Sân Bình Thạnh");
    expect(await client.getMatch("missing")).toBeNull();
  });

  test("throws while list failures are enabled", async () => {
    const client = createFakeMatchClient({ now, failList: true });
    await expect(
      client.listMatches({ area: "all", level: "all" }),
    ).rejects.toThrow("network");
    client.failList = false;
    await expect(
      client.listMatches({ area: "all", level: "all" }),
    ).resolves.toHaveLength(createFixtureMatches(now).length);
  });

  test("follows a host and rejects a full guest join", async () => {
    const client = createFakeMatchClient({ now });
    expect(await client.setFollowing("host-an", true)).toBe(true);
    expect(client.isFollowing("host-an")).toBe(true);
    expect(await client.setFollowing("host-an", false)).toBe(false);

    const full = await client.addGuest("m-hk-tomorrow", {
      id: "guest-extra",
      displayName: "Extra",
      initials: initialsFromDisplayName("Extra"),
      level: null,
      isGuest: true,
      isYou: false,
      email: "extra@example.com",
      verified: true,
      outsideRange: false,
    });
    expect(full).toBe("full");
  });

  test("adds and removes a guest", async () => {
    const client = createFakeMatchClient({ now });
    const added = await client.addGuest("m-bt-sat", {
      id: "guest-lan",
      displayName: "Lan Pham",
      initials: "LP",
      level: null,
      isGuest: true,
      isYou: false,
      email: "lan@example.com",
      verified: true,
      outsideRange: false,
    });
    expect(added).toBe("ok");
    const match = await client.getMatch("m-bt-sat");
    expect(match?.players).toHaveLength(1);
    expect(await client.removeGuest("m-bt-sat", "lan@example.com")).toBe(true);
    expect((await client.getMatch("m-bt-sat"))?.players).toHaveLength(0);
  });
});
