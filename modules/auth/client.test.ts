import { afterEach, describe, expect, test, vi } from "vitest";

import { createFakeAuthClient } from "./client";

afterEach(() => {
  vi.useRealTimers();
});

describe("createFakeAuthClient", () => {
  test("sendEmailCode returns API-driven cooldown (not a hard-coded 30s)", async () => {
    const client = createFakeAuthClient({
      sendDelayMs: 0,
      defaultResendCooldownSeconds: 45,
    });
    const result = await client.sendEmailCode({
      email: "ok@example.com",
      turnstileToken: "tok",
    });
    expect(result).toEqual({ ok: true, resendAvailableInSeconds: 45 });
  });

  test("sendEmailCode rate-limits rate@ local part", async () => {
    const client = createFakeAuthClient({ sendDelayMs: 0 });
    const result = await client.sendEmailCode({
      email: "rate@example.com",
      turnstileToken: "tok",
    });
    expect(result).toEqual({
      ok: false,
      error: "rate_limited",
      retryAfterSeconds: 90,
    });
  });

  test("sendEmailCode network failure for network@ local part", async () => {
    const client = createFakeAuthClient({ sendDelayMs: 0 });
    const result = await client.sendEmailCode({
      email: "network@example.com",
      turnstileToken: "tok",
    });
    expect(result).toEqual({ ok: false, error: "network_error" });
  });

  test("verifyEmailCode success, wrong, expired, locked", async () => {
    const client = createFakeAuthClient({ verifyDelayMs: 0 });
    await expect(
      client.verifyEmailCode({ email: "ok@example.com", code: "000000" }),
    ).resolves.toMatchObject({ ok: true });
    await expect(
      client.verifyEmailCode({ email: "ok@example.com", code: "111111" }),
    ).resolves.toEqual({
      ok: false,
      error: "wrong_code",
      attemptsLeft: 4,
    });
    await expect(
      client.verifyEmailCode({ email: "ok@example.com", code: "222222" }),
    ).resolves.toEqual({ ok: false, error: "expired" });
    await expect(
      client.verifyEmailCode({ email: "ok@example.com", code: "333333" }),
    ).resolves.toEqual({
      ok: false,
      error: "locked",
      retryAfterSeconds: 120,
    });
  });

  test("sendEmailCode returns resend_limited for resend-limit@", async () => {
    const client = createFakeAuthClient({ sendDelayMs: 0 });
    const result = await client.sendEmailCode({
      email: "resend-limit@example.com",
      turnstileToken: "tok",
    });
    expect(result).toEqual({
      ok: false,
      error: "resend_limited",
      retryAfterSeconds: 180,
    });
  });

  test("social auth URLs sanitize next via allowlist", () => {
    const client = createFakeAuthClient();
    expect(client.getGoogleAuthUrl("/me")).toContain(encodeURIComponent("/me"));
    expect(client.getFacebookAuthUrl("https://evil.example")).toContain(
      encodeURIComponent("/"),
    );
  });

  test("display name never uses email local-part or Member", async () => {
    const client = createFakeAuthClient({ verifyDelayMs: 0 });
    const result = await client.verifyEmailCode({
      email: "player@example.com",
      code: "123456",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.session.user.displayName).toMatch(/^Player [A-Z0-9]{4}$/);
      expect(result.session.user.displayName.toLowerCase()).not.toBe("player");
      expect(result.session.user.displayName).not.toContain("Member");
    }
  });
});
