import { describe, expect, test } from "vitest";

import { filterMatches } from "./filter";
import { createFixtureMatches } from "./fixtures";

describe("filterMatches", () => {
  const matches = createFixtureMatches(Date.parse("2026-06-01T12:00:00Z"));

  test("returns every match for all areas and levels, soonest first", () => {
    const ids = filterMatches(matches, { area: "all", level: "all" }).map(
      (match) => match.id,
    );
    expect(ids[0]).toBe("m-q1-past");
    expect(ids).toContain("m-q1-tonight");
    expect(ids).toContain("m-bt-sat");
  });

  test("filters by area", () => {
    const ids = filterMatches(matches, { area: "hn-hk", level: "all" }).map(
      (match) => match.id,
    );
    expect(ids).toEqual(["m-hk-tomorrow"]);
  });

  test("keeps open-level matches and in-range matches", () => {
    const ids = filterMatches(matches, { area: "all", level: "k" }).map(
      (match) => match.id,
    );
    expect(ids).toContain("m-hk-tomorrow");
    expect(ids).toContain("m-bt-sat");
    expect(ids).not.toContain("m-q1-tonight");
  });

  test("treats an unknown level as all levels", () => {
    expect(filterMatches(matches, { area: "all", level: "nope" })).toHaveLength(
      matches.length,
    );
  });
});
