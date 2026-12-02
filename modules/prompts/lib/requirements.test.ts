import { expect, test } from "vitest";

import {
  evaluateCreateMatchRequirements,
  evaluateJoinRequirements,
  levelFlagForJoin,
} from "./requirements";
import { permanentUntil, snoozeUntil } from "./skip-memory";

const rangeMatch = { levelMin: "k" as const, levelMax: "pro" as const };
const openMatch = { levelMin: null, levelMax: null };

test("open-level match has no level requirement", () => {
  const result = evaluateJoinRequirements({
    userLevel: null,
    match: openMatch,
    levelSkip: null,
  });
  expect(result.requirements).toEqual([]);
  expect(levelFlagForJoin(null, openMatch)).toBe("none");
});

test("level-range match with no level opens level suggestion", () => {
  const result = evaluateJoinRequirements({
    userLevel: null,
    match: rangeMatch,
    levelSkip: null,
  });
  expect(result.requirements).toHaveLength(1);
  expect(result.requirements[0]?.reason).toBe("match_has_level_range");
  expect(result.requirements[0]?.enforcement).toBe("suggested");
});

test("level outside range opens mismatch suggestion", () => {
  const result = evaluateJoinRequirements({
    userLevel: "tb",
    match: rangeMatch,
    levelSkip: null,
  });
  expect(result.requirements[0]?.reason).toBe("level_mismatch");
  expect(result.requirements[0]?.details).toEqual({
    mine: "tb",
    range: ["k", "pro"],
  });
  expect(levelFlagForJoin("tb", rangeMatch)).toBe("outside_range");
});

test("fitting level has no sheet", () => {
  const result = evaluateJoinRequirements({
    userLevel: "k",
    match: rangeMatch,
    levelSkip: null,
  });
  expect(result.requirements).toEqual([]);
  expect(levelFlagForJoin("k", rangeMatch)).toBe("none");
});

test("skipped level stays hidden during snooze", () => {
  const now = 1_700_000_000_000;
  const result = evaluateJoinRequirements({
    userLevel: null,
    match: rangeMatch,
    levelSkip: { field: "level", until: snoozeUntil(now) },
    now,
  });
  expect(result.requirements).toEqual([]);
  expect(levelFlagForJoin(null, rangeMatch)).toBe("not_set");
});

test("host intro shows once until dismissed", () => {
  expect(
    evaluateCreateMatchRequirements({ hostIntroSkip: null }).requirements[0]
      ?.reason,
  ).toBe("host_intro");
  expect(
    evaluateCreateMatchRequirements({
      hostIntroSkip: { field: "host_intro", until: permanentUntil() },
    }).requirements,
  ).toEqual([]);
});
