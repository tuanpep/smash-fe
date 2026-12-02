import { describe, expect, test, vi } from "vitest";

import { createFakeAuthClient, resumeAfterSignIn } from "@/modules/auth/client";
import {
  DEFAULT_AFTER_SIGN_IN_PATH,
  pendingActionFromNext,
  resolveAfterSignInPath,
  resumePendingAction,
  sanitizeNextPath,
} from "@/modules/auth/lib/next-path";

describe("sanitizeNextPath — rejects open redirects", () => {
  test.each([
    ["https://evil.example/phish"],
    ["http://evil.example"],
    ["HTTPS://EVIL.EXAMPLE/"],
    ["//evil.example"],
    ["//evil.example/path"],
    ["javascript:alert(1)"],
    ["JAVASCRIPT:alert(1)"],
    ["data:text/html,hi"],
    ["\\\\evil.example"],
    ["/\\evil.example"],
    ["/%5cevil.example"],
    ["/%5Cevil.example"],
    ["/matches/1\\@evil"],
    ["\\/matches/abc"],
    ["matches/abc"],
    [""],
    ["   "],
    ["/not-on-allowlist"],
    ["/matches/../settings"],
    ["/matches/%2e%2e/settings"],
    ["/%2f%2fevil.example"],
  ])("rejects %j", (raw) => {
    expect(sanitizeNextPath(raw)).toBeNull();
  });
});

describe("sanitizeNextPath — allowlisted relative paths", () => {
  test.each([
    ["/", "/"],
    ["/matches/abc", "/matches/abc"],
    ["/matches/match_01-2/join", "/matches/match_01-2/join"],
    ["/me", "/me"],
    ["/me/matches", "/me/matches"],
    ["/settings", "/settings"],
    ["/settings/profile", "/settings/profile"],
    ["/guest/cancel/tok_abc-1", "/guest/cancel/tok_abc-1"],
    ["/matches/abc?tab=roster", "/matches/abc?tab=roster"],
    ["/me#top", "/me#top"],
  ])("allows %j → %j", (raw, expected) => {
    expect(sanitizeNextPath(raw)).toBe(expected);
  });
});

describe("resolveAfterSignInPath", () => {
  test("falls back to home when next is unsafe", () => {
    expect(resolveAfterSignInPath("https://evil.example")).toBe(
      DEFAULT_AFTER_SIGN_IN_PATH,
    );
    expect(resolveAfterSignInPath("//host")).toBe(DEFAULT_AFTER_SIGN_IN_PATH);
    expect(resolveAfterSignInPath("javascript:void(0)")).toBe(
      DEFAULT_AFTER_SIGN_IN_PATH,
    );
    expect(resolveAfterSignInPath("/\\evil")).toBe(DEFAULT_AFTER_SIGN_IN_PATH);
  });

  test("returns allowlisted paths unchanged", () => {
    expect(resolveAfterSignInPath("/matches/m1/join")).toBe("/matches/m1/join");
  });
});

describe("resume pending action after sign-in", () => {
  test("allowed next resumes navigation to that path", () => {
    const navigate = vi.fn();
    const action = pendingActionFromNext("/matches/m42/join");
    const resumed = resumePendingAction(action, navigate);

    expect(resumed).toBe("/matches/m42/join");
    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith("/matches/m42/join");
  });

  test("unsafe next resumes the default path instead", () => {
    const navigate = vi.fn();
    const action = pendingActionFromNext("//evil.example");
    resumePendingAction(action, navigate);

    expect(navigate).toHaveBeenCalledWith(DEFAULT_AFTER_SIGN_IN_PATH);
  });

  test("resumeAfterSignIn wires fake client sign-in to allowlisted next", async () => {
    const client = createFakeAuthClient();
    const navigate = vi.fn();

    const verified = await client.verifyEmailCode({
      email: "player@example.com",
      code: "123456",
    });
    expect(verified.ok).toBe(true);

    const action = resumeAfterSignIn("/me/matches", navigate);
    expect(action.path).toBe("/me/matches");
    expect(navigate).toHaveBeenCalledWith("/me/matches");

    const session = await client.getSession();
    expect(session?.user.email).toBe("player@example.com");
    // Display name / initials must not expose the email local-part.
    // Fallback is "Player" + 4 chars (theme defaultNamePrefix/SuffixLength).
    expect(session?.user.displayName).toMatch(/^Player [A-Z0-9]{4}$/);
    expect(session?.user.displayName.toLowerCase()).not.toBe("player");
    expect(session?.user.displayName).not.toContain("Member");
    expect(session?.user.initials).toMatch(/^P[A-Z0-9]$/);
  });

  test("social sign-in callbackURL uses sanitized next only", async () => {
    const client = createFakeAuthClient();

    const safe = await client.signInWithSocial({
      provider: "google",
      next: "/matches/xyz/join",
    });
    expect(safe.ok).toBe(true);
    if (safe.ok) {
      expect(safe.redirectUrl).toContain(
        encodeURIComponent("/matches/xyz/join"),
      );
    }

    const unsafe = await client.signInWithSocial({
      provider: "facebook",
      next: "https://evil.example",
    });
    expect(unsafe.ok).toBe(true);
    if (unsafe.ok) {
      expect(unsafe.redirectUrl).toContain(
        encodeURIComponent(DEFAULT_AFTER_SIGN_IN_PATH),
      );
      expect(unsafe.redirectUrl).not.toContain("evil.example");
    }
  });
});
