import { describe, expect, test } from "vitest";

import { hostRatingPromptFor, RATING_WINDOW_MS } from "./eligibility";

const HOUR = 60 * 60 * 1000;

function matchSlice(now: number) {
  return {
    id: "m-recent",
    hostId: "host-an",
    hostName: "An Nguyen",
    venue: "Court 1",
    endsAt: new Date(now - 2 * HOUR).toISOString(),
    players: [
      {
        id: "user_fake_1",
        isYou: true,
        isGuest: false,
      },
    ],
  };
}

describe("hostRatingPromptFor", () => {
  const now = Date.parse("2026-06-01T12:00:00.000Z");

  test("returns a prompt for a member who just played", () => {
    expect(
      hostRatingPromptFor(matchSlice(now), {
        meUserId: "user_fake_1",
        alreadyRated: false,
        skipped: false,
        now,
      }),
    ).toMatchObject({
      matchId: "m-recent",
      hostId: "host-an",
    });
  });

  test("hides after skip, submit, or window close", () => {
    const match = matchSlice(now);
    expect(
      hostRatingPromptFor(match, {
        meUserId: "user_fake_1",
        alreadyRated: true,
        skipped: false,
        now,
      }),
    ).toBeNull();
    expect(
      hostRatingPromptFor(match, {
        meUserId: "user_fake_1",
        alreadyRated: false,
        skipped: true,
        now,
      }),
    ).toBeNull();
    expect(
      hostRatingPromptFor(match, {
        meUserId: "user_fake_1",
        alreadyRated: false,
        skipped: false,
        now: now + RATING_WINDOW_MS,
      }),
    ).toBeNull();
  });

  test("does not ask the host to rate themselves", () => {
    expect(
      hostRatingPromptFor(matchSlice(now), {
        meUserId: "host-an",
        alreadyRated: false,
        skipped: false,
        now,
      }),
    ).toBeNull();
  });
});
