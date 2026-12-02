import type { ProfileFields, ProfilePatch } from "./types";

const PATCH_KEYS = [
  "display_name",
  "avatar_url",
  "level",
  "area_code",
  "locale",
  "intent",
] as const satisfies ReadonlyArray<keyof ProfilePatch>;

/**
 * Builds a partial PATCH body with only fields that actually changed.
 * An empty object means the caller must send nothing.
 */
export function buildProfilePatch(
  before: Pick<
    ProfileFields,
    "display_name" | "avatar_url" | "level" | "area_code" | "locale" | "intent"
  >,
  after: ProfilePatch,
): ProfilePatch {
  const patch: ProfilePatch = {};

  for (const key of PATCH_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(after, key)) {
      continue;
    }
    const next = after[key];
    const prev = before[key];
    if (next !== prev) {
      // Assign through a narrow helper so TS keeps the union intact.
      Object.assign(patch, { [key]: next });
    }
  }

  return patch;
}

export function isEmptyPatch(patch: ProfilePatch): boolean {
  return Object.keys(patch).length === 0;
}
