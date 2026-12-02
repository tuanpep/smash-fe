import { cleanup, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import type { AuthUser } from "../client";

import { MemberActionsBar } from "./member-actions-bar";

afterEach(() => {
  cleanup();
});

function user(partial: Partial<AuthUser> = {}): AuthUser {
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

function renderBar(current: AuthUser | null) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <MemberActionsBar user={current} />
    </NextIntlClientProvider>,
  );
}

describe("MemberActionsBar", () => {
  test("disables join, host and follow for inactive users", () => {
    renderBar(
      user({ isActive: false, emailVerified: false, email: "x@example.com" }),
    );
    expect(screen.getByTestId("member-action-join")).toBeDisabled();
    expect(screen.getByTestId("member-action-host")).toBeDisabled();
    expect(screen.getByTestId("member-action-follow")).toBeDisabled();
  });

  test("enables actions for active verified users", () => {
    renderBar(user({}));
    expect(screen.getByTestId("member-action-join")).toBeEnabled();
    expect(screen.getByTestId("member-action-host")).toBeEnabled();
    expect(screen.getByTestId("member-action-follow")).toBeEnabled();
  });
});
