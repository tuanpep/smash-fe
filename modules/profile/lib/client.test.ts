import { describe, expect, test } from "vitest";

import { createFakeProfileClient, createMeFixture } from "./client";

describe("createFakeProfileClient", () => {
  test("patchProfile sends only changed fields", async () => {
    const client = createFakeProfileClient({
      me: createMeFixture({
        profile: { display_name: "Minh", level: "tb" },
      }),
    });

    await client.patchProfile({ display_name: "Minh Anh", level: "tb" });
    expect(client.lastPatch).toEqual({ display_name: "Minh Anh" });
    expect(client.patchCallCount).toBe(1);
  });

  test("empty save does not count as a real patch send", async () => {
    const client = createFakeProfileClient({
      me: createMeFixture({
        profile: { display_name: "Minh", level: "tb" },
      }),
    });

    await client.patchProfile({});
    expect(client.patchCallCount).toBe(0);
    expect(client.emptyPatchCallCount).toBe(1);
    expect(client.lastPatch).toBeNull();
  });

  test("uploadAvatar rejects files over 5 MB", async () => {
    const client = createFakeProfileClient();
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.jpg", {
      type: "image/jpeg",
    });
    const result = await client.uploadAvatar(big);
    expect(result).toEqual({ ok: false, error: "too_large" });
  });

  test("uploadAvatar can fail and succeed", async () => {
    const failing = createFakeProfileClient({ failNextUpload: true });
    const fail = await failing.uploadAvatar(
      new File([new Uint8Array(10)], "a.jpg", { type: "image/jpeg" }),
    );
    expect(fail).toEqual({ ok: false, error: "failed" });

    const ok = await failing.uploadAvatar(
      new File([new Uint8Array(10)], "b.jpg", { type: "image/jpeg" }),
    );
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.avatarUrl).toContain("b.jpg");
    }
  });
});
