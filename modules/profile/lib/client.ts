import {
  initialsFromDisplayName,
  resolveDisplayName,
} from "@/modules/auth/lib/display-name";

import { computeProfileCompleteness } from "./completeness";
import { buildProfilePatch, isEmptyPatch } from "./patch";
import type {
  AvatarUploadResult,
  MeProfile,
  ProfileFields,
  ProfilePatch,
} from "./types";

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

export type ProfileClient = {
  getMe(): Promise<MeProfile>;
  /**
   * Partial profile update. Empty patch is a no-op (nothing is sent).
   * Returns the updated Me snapshot.
   */
  patchProfile(patch: ProfilePatch): Promise<MeProfile>;
  uploadAvatar(file: File): Promise<AvatarUploadResult>;
};

export type FakeProfileClientOptions = {
  me?: MeProfile;
  uploadDelayMs?: number;
  /** Force the next upload to fail (after size check). */
  failNextUpload?: boolean;
};

export type FakeProfileClient = ProfileClient & {
  setMe(me: MeProfile): void;
  /** Last non-empty patch body passed to patchProfile (null if none / empty). */
  lastPatch: ProfilePatch | null;
  /** How many times patchProfile was invoked with a non-empty body. */
  patchCallCount: number;
  /** How many times patchProfile was invoked with an empty body (should stay 0 from UI). */
  emptyPatchCallCount: number;
};

function delay(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function withDerived(me: MeProfile): MeProfile {
  const displayName = resolveDisplayName({
    name: me.profile.display_name,
    email: me.email,
    seed: me.userId,
    fallback: me.profile.display_name_effective,
  });
  const profile: ProfileFields = {
    ...me.profile,
    display_name_effective: displayName,
  };
  return {
    ...me,
    profile,
    profileCompleteness: computeProfileCompleteness(profile),
    initials: initialsFromDisplayName(displayName),
  };
}

export function createMeFixture(
  partial: {
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    profile?: Partial<ProfileFields>;
  } = {},
): MeProfile {
  const userId = partial.userId ?? "user_fixture_1";
  const email = partial.email ?? null;
  const displayName = resolveDisplayName({
    name: partial.profile?.display_name,
    email,
    seed: userId,
  });

  const profile: ProfileFields = {
    display_name: partial.profile?.display_name ?? null,
    display_name_effective:
      partial.profile?.display_name_effective ?? displayName,
    avatar_url: partial.profile?.avatar_url ?? null,
    level: partial.profile?.level ?? null,
    area_code: partial.profile?.area_code ?? null,
    locale: partial.profile?.locale ?? null,
    intent: partial.profile?.intent ?? null,
  };

  return withDerived({
    userId,
    email,
    emailVerified: partial.emailVerified ?? Boolean(email),
    profile,
    profileCompleteness: computeProfileCompleteness(profile),
    initials: initialsFromDisplayName(displayName),
  });
}

/**
 * In-memory adapter until smash-api GET/PATCH /v1/me exists.
 */
export function createFakeProfileClient(
  options: FakeProfileClientOptions = {},
): FakeProfileClient {
  let me = withDerived(
    options.me ??
      createMeFixture({
        userId: "user_fake_1",
        email: "member@example.com",
        profile: { display_name: "Minh Anh" },
      }),
  );
  let failNextUpload = options.failNextUpload ?? false;

  const client: FakeProfileClient = {
    lastPatch: null,
    patchCallCount: 0,
    emptyPatchCallCount: 0,

    setMe(next) {
      me = withDerived(next);
    },

    async getMe() {
      return withDerived(me);
    },

    async patchProfile(patch) {
      if (isEmptyPatch(patch)) {
        client.emptyPatchCallCount += 1;
        return withDerived(me);
      }

      const applied = buildProfilePatch(me.profile, patch);
      if (isEmptyPatch(applied)) {
        client.emptyPatchCallCount += 1;
        return withDerived(me);
      }

      client.lastPatch = applied;
      client.patchCallCount += 1;

      const nextProfile: ProfileFields = {
        ...me.profile,
        ...applied,
      };

      if (
        Object.prototype.hasOwnProperty.call(applied, "display_name") &&
        applied.display_name !== undefined
      ) {
        nextProfile.display_name = applied.display_name;
        nextProfile.display_name_effective = resolveDisplayName({
          name: applied.display_name,
          email: me.email,
          seed: me.userId,
        });
      }

      me = withDerived({
        ...me,
        profile: nextProfile,
      });
      return me;
    },

    async uploadAvatar(file) {
      if (file.size > AVATAR_MAX_BYTES) {
        return { ok: false, error: "too_large" };
      }
      await delay(options.uploadDelayMs ?? 0);
      if (failNextUpload) {
        failNextUpload = false;
        return { ok: false, error: "failed" };
      }
      // Upload returns a URL only; callers PATCH avatar_url separately.
      const avatarUrl = `blob:fake-avatar/${encodeURIComponent(file.name)}`;
      return { ok: true, avatarUrl };
    },
  };

  return client;
}

export { AVATAR_MAX_BYTES };
