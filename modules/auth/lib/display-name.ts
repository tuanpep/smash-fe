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

const DEFAULT_FALLBACK = "Member";
const ULTIMATE_FALLBACK = "User";

function safeFallback(preferred: string, local: string | null): string {
  if (local && preferred.toLowerCase() === local) {
    return ULTIMATE_FALLBACK;
  }
  return preferred;
}

/**
 * Picks a safe display name. Rejects values that equal the email local-part
 * (case-insensitive). Falls back to a generic label when nothing else is usable.
 */
export function resolveDisplayName(input: {
  name?: string | null;
  email?: string | null;
  fallback?: string;
}): string {
  const local = emailLocalPart(input.email);
  const fallback = safeFallback(
    input.fallback?.trim() || DEFAULT_FALLBACK,
    local,
  );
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
