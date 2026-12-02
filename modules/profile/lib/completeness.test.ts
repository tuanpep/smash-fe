import { describe, expect, test } from "vitest";

import { computeProfileCompleteness } from "./completeness";

describe("computeProfileCompleteness", () => {
  test("counts n of 4 and lists missing fields", () => {
    const empty = computeProfileCompleteness({
      display_name: null,
      avatar_url: null,
      level: null,
      area_code: null,
    });
    expect(empty).toEqual({
      percent: 0,
      done: 0,
      total: 4,
      missing: ["display_name", "avatar_url", "level", "area_code"],
      complete: false,
    });

    const partial = computeProfileCompleteness({
      display_name: "Minh",
      avatar_url: null,
      level: "tb",
      area_code: null,
    });
    expect(partial.done).toBe(2);
    expect(partial.percent).toBe(50);
    expect(partial.missing).toEqual(["avatar_url", "area_code"]);

    const full = computeProfileCompleteness({
      display_name: "Minh",
      avatar_url: "https://cdn.example/a.jpg",
      level: "k",
      area_code: "hcm-q1",
    });
    expect(full.complete).toBe(true);
    expect(full.done).toBe(4);
    expect(full.missing).toEqual([]);
  });

  test("ignores whitespace-only display names", () => {
    const result = computeProfileCompleteness({
      display_name: "   ",
      avatar_url: null,
      level: null,
      area_code: null,
    });
    expect(result.missing).toContain("display_name");
  });
});
