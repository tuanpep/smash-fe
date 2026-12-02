import type { LevelId } from "@/modules/ui/theme/smash-tokens";

/** Completeness fields counted as n of 4 (Spec §7.3). */
export const PROFILE_COMPLETENESS_FIELDS = [
  "display_name",
  "avatar_url",
  "level",
  "area_code",
] as const;

export type ProfileCompletenessField =
  (typeof PROFILE_COMPLETENESS_FIELDS)[number];

export type ProfileFields = {
  display_name: string | null;
  display_name_effective: string;
  avatar_url: string | null;
  level: LevelId | null;
  area_code: string | null;
  locale: "vi" | "en" | null;
  intent: "host" | "player" | "both" | null;
};

export type ProfileCompleteness = {
  percent: number;
  done: number;
  total: 4;
  missing: ProfileCompletenessField[];
  complete: boolean;
};

/** Partial PATCH body — only changed fields; empty object means send nothing. */
export type ProfilePatch = {
  display_name?: string | null;
  avatar_url?: string | null;
  level?: LevelId | null;
  area_code?: string | null;
  locale?: "vi" | "en" | null;
  intent?: "host" | "player" | "both" | null;
};

export type MeProfile = {
  userId: string;
  email: string | null;
  emailVerified: boolean;
  profile: ProfileFields;
  profileCompleteness: ProfileCompleteness;
  /** Initials from display_name_effective only. */
  initials: string;
};

export type AvatarUploadState = "idle" | "uploading" | "failed" | "saved";

export type AvatarUploadResult =
  | { ok: true; avatarUrl: string }
  | { ok: false; error: "too_large" | "failed" };
