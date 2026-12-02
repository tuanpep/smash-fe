import {
  PROFILE_COMPLETENESS_FIELDS,
  type ProfileCompleteness,
  type ProfileCompletenessField,
  type ProfileFields,
} from "./types";

function isSet(
  field: ProfileCompletenessField,
  profile: Pick<
    ProfileFields,
    "display_name" | "avatar_url" | "level" | "area_code"
  >,
): boolean {
  switch (field) {
    case "display_name":
      return Boolean(profile.display_name?.trim());
    case "avatar_url":
      return Boolean(profile.avatar_url);
    case "level":
      return profile.level != null;
    case "area_code":
      return Boolean(profile.area_code);
  }
}

/** Derived completeness for the four design fields (never stored). */
export function computeProfileCompleteness(
  profile: Pick<
    ProfileFields,
    "display_name" | "avatar_url" | "level" | "area_code"
  >,
): ProfileCompleteness {
  const missing = PROFILE_COMPLETENESS_FIELDS.filter(
    (field) => !isSet(field, profile),
  );
  const done = PROFILE_COMPLETENESS_FIELDS.length - missing.length;
  const total = 4 as const;
  const percent = Math.round((done / total) * 100);

  return {
    percent,
    done,
    total,
    missing,
    complete: missing.length === 0,
  };
}
