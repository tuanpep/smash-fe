import { describe, expect, test } from "vitest";

import { formatRetryTime } from "./format-retry-time";

describe("formatRetryTime", () => {
  test("formats seconds as m:ss", () => {
    expect(formatRetryTime(90)).toBe("1:30");
    expect(formatRetryTime(45)).toBe("0:45");
    expect(formatRetryTime(0)).toBe("0:00");
  });
});
