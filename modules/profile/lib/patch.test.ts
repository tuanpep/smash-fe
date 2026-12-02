import { describe, expect, test } from "vitest";

import { buildProfilePatch, isEmptyPatch } from "./patch";
import type { ProfileFields } from "./types";

const base: Pick<
  ProfileFields,
  "display_name" | "avatar_url" | "level" | "area_code" | "locale" | "intent"
> = {
  display_name: "Minh",
  avatar_url: null,
  level: "tb",
  area_code: "hcm-q1",
  locale: "vi",
  intent: null,
};

describe("buildProfilePatch", () => {
  test("includes only changed fields", () => {
    expect(
      buildProfilePatch(base, {
        display_name: "Minh Anh",
        level: "tb",
      }),
    ).toEqual({ display_name: "Minh Anh" });
  });

  test("empty save produces an empty patch", () => {
    const patch = buildProfilePatch(base, {
      display_name: "Minh",
      avatar_url: null,
      level: "tb",
      area_code: "hcm-q1",
    });
    expect(patch).toEqual({});
    expect(isEmptyPatch(patch)).toBe(true);
  });

  test("can clear a field with null", () => {
    expect(buildProfilePatch(base, { level: null })).toEqual({ level: null });
  });
});
