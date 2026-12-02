import { afterEach, describe, expect, test, vi } from "vitest";

import { createFakeAuthClient } from "./client";

afterEach(() => {
  vi.useRealTimers();
});

describe("createFakeAuthClient", () => {
  test("sendCode returns API-driven cooldown (not a hard-coded 30s)", async () => {
    const client = createFakeAuthClient({
      sendDelayMs: 0,
      defaultResendCooldownSeconds: 45,
    });
    const result = await client.sendCode({ email: "ok@example.com" });
    expect(result).toEqual({ ok: true, resendCooldownSeconds: 45 });
  });

  test("sendCode rate-limits rate@ local part", async () => {
    const client = createFakeAuthClient({ sendDelayMs: 0 });
    const result = await client.sendCode({ email: "rate@example.com" });
    expect(result).toEqual({
      ok: false,
      error: "rate_limited",
      retryAfterSeconds: 90,
    });
  });

  test("sendCode network failure for network@ local part", async () => {
    const client = createFakeAuthClient({ sendDelayMs: 0 });
    const result = await client.sendCode({ email: "network@example.com" });
    expect(result).toEqual({ ok: false, error: "network_error" });
  });

  test("verifyCode success, wrong, expired, locked", async () => {
    const client = createFakeAuthClient({ verifyDelayMs: 0 });
    await expect(
      client.verifyCode({ email: "ok@example.com", code: "000000" }),
    ).resolves.toEqual({ ok: true });
    await expect(
      client.verifyCode({ email: "ok@example.com", code: "111111" }),
    ).resolves.toEqual({ ok: false, error: "wrong", attemptsLeft: 2 });
    await expect(
      client.verifyCode({ email: "ok@example.com", code: "222222" }),
    ).resolves.toEqual({ ok: false, error: "expired" });
    await expect(
      client.verifyCode({ email: "ok@example.com", code: "333333" }),
    ).resolves.toEqual({
      ok: false,
      error: "locked",
      retryAfterSeconds: 120,
    });
  });

  test("resendCode returns resend_limited for resend-limit@", async () => {
    const client = createFakeAuthClient({ resendDelayMs: 0 });
    const result = await client.resendCode({
      email: "resend-limit@example.com",
    });
    expect(result).toEqual({
      ok: false,
      error: "resend_limited",
      retryAfterSeconds: 180,
    });
  });

  test("social auth URLs are paths", () => {
    const client = createFakeAuthClient();
    expect(client.getGoogleAuthUrl()).toBe("/auth/oauth/google");
    expect(client.getFacebookAuthUrl()).toBe("/auth/oauth/facebook");
  });
});
