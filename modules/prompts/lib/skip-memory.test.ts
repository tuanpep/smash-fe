import { expect, test } from "vitest";

import {
  isSkipped,
  permanentUntil,
  PROMPT_SNOOZE_MS,
  snoozeUntil,
} from "./skip-memory";

test("snooze hides a prompt for 7 days", () => {
  const now = 1_700_000_000_000;
  const until = snoozeUntil(now);
  expect(until - now).toBe(PROMPT_SNOOZE_MS);
  expect(isSkipped({ field: "level", until }, now)).toBe(true);
  expect(isSkipped({ field: "level", until }, until)).toBe(false);
  expect(isSkipped({ field: "level", until }, until + 1)).toBe(false);
});

test("permanent skip never expires", () => {
  const until = permanentUntil();
  expect(isSkipped({ field: "host_intro", until }, Date.now())).toBe(true);
  expect(
    isSkipped({ field: "host_intro", until }, Number.MAX_SAFE_INTEGER),
  ).toBe(true);
});

test("missing entry is not skipped", () => {
  expect(isSkipped(null)).toBe(false);
  expect(isSkipped(undefined)).toBe(false);
});
