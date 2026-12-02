import { describe, expect, test } from "vitest";

import type { AuthUser } from "../client";

import { canPerformMemberActions } from "./capabilities";

function user(partial: Partial<AuthUser>): AuthUser {
  return {
    id: "u1",
    email: "a@example.com",
    emailVerified: true,
    displayName: "Player AB12",
    initials: "PA",
    isAnonymous: false,
    isActive: true,
    ...partial,
  };
}

describe("canPerformMemberActions", () => {
  test("allows active verified members", () => {
    expect(canPerformMemberActions(user({}))).toBe(true);
  });

  test("blocks inactive, unverified, or missing email", () => {
    expect(canPerformMemberActions(null)).toBe(false);
    expect(canPerformMemberActions(user({ isActive: false }))).toBe(false);
    expect(canPerformMemberActions(user({ emailVerified: false }))).toBe(false);
    expect(canPerformMemberActions(user({ email: null }))).toBe(false);
  });
});
