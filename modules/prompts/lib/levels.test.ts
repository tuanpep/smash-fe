import { expect, test } from "vitest";

import { hasLevelRange, isLevelInRange } from "@/lib/theme/level-range";

import { levelFromApi, levelToApi } from "./levels";

test("maps LevelId to API snake_case and back", () => {
  expect(levelToApi("tbMinus")).toBe("tb_minus");
  expect(levelToApi("kPlus")).toBe("k_plus");
  expect(levelFromApi("tb_minus")).toBe("tbMinus");
  expect(levelFromApi("k_plus")).toBe("kPlus");
});

test("open range has no bounds", () => {
  expect(hasLevelRange(null, null)).toBe(false);
  expect(hasLevelRange("k", null)).toBe(true);
  expect(hasLevelRange(null, "pro")).toBe(true);
});

test("isLevelInRange is inclusive", () => {
  expect(isLevelInRange("tb", "tb", "k")).toBe(true);
  expect(isLevelInRange("k", "tb", "k")).toBe(true);
  expect(isLevelInRange("y", "tb", "k")).toBe(false);
  expect(isLevelInRange("pro", "tb", "k")).toBe(false);
});
