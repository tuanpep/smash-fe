import { describe, expect, test } from "vitest";

import { cancelTiming, guestEmailVisibility } from "./email-access";

const HOUR = 60 * 60 * 1000;

describe("guestEmailVisibility", () => {
  const endsAt = "2026-06-01T12:00:00.000Z";
  const end = Date.parse(endsAt);

  test("is open before the match ends", () => {
    expect(guestEmailVisibility(endsAt, end - HOUR)).toBe("open");
  });

  test("is expiring after the match until 7 days later", () => {
    expect(guestEmailVisibility(endsAt, end + HOUR)).toBe("expiring");
    expect(guestEmailVisibility(endsAt, end + 6 * 24 * HOUR)).toBe("expiring");
  });

  test("is masked 7 days after the match ends", () => {
    expect(guestEmailVisibility(endsAt, end + 7 * 24 * HOUR)).toBe("masked");
  });

  test("masks an unreadable end time", () => {
    expect(guestEmailVisibility("not-a-date", end)).toBe("masked");
  });
});

describe("cancelTiming", () => {
  const start = Date.parse("2026-06-01T18:00:00.000Z");

  test("is open more than two hours before start", () => {
    expect(cancelTiming(start, start - 3 * HOUR)).toBe("open");
  });

  test("is late inside the two-hour window", () => {
    expect(cancelTiming(start, start - HOUR)).toBe("late");
  });

  test("is started at or after the start", () => {
    expect(cancelTiming(start, start)).toBe("started");
  });
});
