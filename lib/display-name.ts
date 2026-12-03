/**
 * Display names and initials must never expose an email local-part
 * (Security / privacy: host-visible labels stay non-identifying by mailbox).
 */

const EMAIL_LOCAL_PART = /^([^@]+)@/;

export function emailLocalPart(
  email: string | null | undefined,
): string | null {
  if (!email) {
    return null;
  }
  const match = EMAIL_LOCAL_PART.exec(email.trim());
  return match?.[1]?.toLowerCase() ?? null;
}

/** Matches theme `other.defaultNamePrefix` / `defaultNameSuffixLength`. */
export const DEFAULT_NAME_PREFIX = "Player";
export const DEFAULT_NAME_SUFFIX_LENGTH = 4;

const SUFFIX_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function suffixFromSeed(seed: string, length: number): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let n = hash >>> 0;
  let suffix = "";
  for (let i = 0; i < length; i += 1) {
    suffix += SUFFIX_ALPHABET[n % SUFFIX_ALPHABET.length]!;
    n = Math.floor(n / SUFFIX_ALPHABET.length);
  }
  return suffix;
}

/**
 * Default host-visible label: "Player" + a space + 4 non-email-derived chars.
 * Seed should be a user id (or other non-mailbox token), never an email local-part alone.
 */
export function generateDefaultDisplayName(seed: string): string {
  return `${DEFAULT_NAME_PREFIX} ${suffixFromSeed(seed, DEFAULT_NAME_SUFFIX_LENGTH)}`;
}

function safeFallback(preferred: string, local: string | null): string {
  if (local && preferred.toLowerCase() === local) {
    return generateDefaultDisplayName(`fallback:${local.length}`);
  }
  return preferred;
}

/**
 * Picks a safe display name. Rejects values that equal the email local-part
 * (case-insensitive). Falls back to "Player" + 4 chars when nothing else is usable.
 */
export function resolveDisplayName(input: {
  name?: string | null;
  email?: string | null;
  fallback?: string;
  /** Stable seed for the Player+4 fallback (prefer user id). */
  seed?: string;
}): string {
  const local = emailLocalPart(input.email);
  const generated = generateDefaultDisplayName(
    input.seed ?? `id:${input.email ?? "anon"}`,
  );
  const fallback = safeFallback(input.fallback?.trim() || generated, local);
  const name = input.name?.trim() ?? "";

  if (!name) {
    return fallback;
  }

  if (local && name.toLowerCase() === local) {
    return fallback;
  }

  // Reject "local@domain" pasted as a name.
  if (name.includes("@")) {
    return fallback;
  }

  return name;
}

/** Initials from an already-safe display name (never from email). */
export function initialsFromDisplayName(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean).slice(0, 2);

  if (parts.length === 0) {
    return "?";
  }

  return parts.map((part) => part[0]!.toUpperCase()).join("");
}
