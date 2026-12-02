/**
 * Post-login `next` path allowlist (Security B6 / FE-12).
 *
 * Only relative app paths may be resumed after sign-in. Absolute URLs,
 * protocol-relative hosts, javascript: URIs, and backslash tricks are rejected.
 */

export const DEFAULT_AFTER_SIGN_IN_PATH = "/" as const;

/**
 * Pathname patterns allowed for the post-login `next` parameter.
 * Patterns match pathname only (query/hash stripped before comparison).
 */
export const NEXT_PATH_ALLOWLIST: readonly RegExp[] = [
  /^\/$/,
  /^\/matches\/[A-Za-z0-9_-]+$/,
  /^\/matches\/[A-Za-z0-9_-]+\/join$/,
  /^\/me$/,
  /^\/me\/matches$/,
  /^\/settings$/,
  /^\/settings\/[A-Za-z0-9_-]+$/,
  /^\/guest\/cancel\/[A-Za-z0-9_-]+$/,
];

const CONTROL_OR_WHITESPACE = /[\u0000-\u001f\u007f\s]/;

function tryDecodeOnce(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function hasBackslash(value: string): boolean {
  return value.includes("\\") || value.includes("%5c") || value.includes("%5C");
}

function looksLikeScheme(value: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value);
}

function stripQueryAndHash(path: string): {
  pathname: string;
  suffix: string;
} {
  const hashIndex = path.indexOf("#");
  const queryIndex = path.indexOf("?");
  let cut = path.length;
  if (hashIndex >= 0) {
    cut = Math.min(cut, hashIndex);
  }
  if (queryIndex >= 0) {
    cut = Math.min(cut, queryIndex);
  }
  return {
    pathname: path.slice(0, cut),
    suffix: path.slice(cut),
  };
}

function isAllowlistedPathname(pathname: string): boolean {
  return NEXT_PATH_ALLOWLIST.some((pattern) => pattern.test(pathname));
}

/**
 * Returns a safe relative path (pathname + optional query/hash) when `raw`
 * is an allowlisted in-app destination; otherwise `null`.
 */
export function sanitizeNextPath(
  raw: string | null | undefined,
): string | null {
  if (raw == null) {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed || CONTROL_OR_WHITESPACE.test(trimmed)) {
    return null;
  }

  if (hasBackslash(trimmed)) {
    return null;
  }

  // Reject absolute / scheme URLs before and after a single decode pass.
  if (looksLikeScheme(trimmed) || trimmed.startsWith("//")) {
    return null;
  }

  const decoded = tryDecodeOnce(trimmed);
  if (decoded == null) {
    return null;
  }

  if (
    decoded !== trimmed &&
    (hasBackslash(decoded) ||
      looksLikeScheme(decoded) ||
      decoded.startsWith("//") ||
      CONTROL_OR_WHITESPACE.test(decoded))
  ) {
    return null;
  }

  const candidate = decoded;

  if (!candidate.startsWith("/")) {
    return null;
  }

  // Protocol-relative after normalization: "/\\evil", "//host", "/../http://…"
  if (candidate.startsWith("//") || candidate.startsWith("/\\")) {
    return null;
  }

  const { pathname, suffix } = stripQueryAndHash(candidate);

  if (
    !pathname.startsWith("/") ||
    pathname.startsWith("//") ||
    hasBackslash(pathname) ||
    pathname.includes("..")
  ) {
    return null;
  }

  // Reject nested schemes smuggled in the path or query/hash.
  if (looksLikeScheme(pathname.slice(1)) || looksLikeScheme(suffix.slice(1))) {
    return null;
  }

  if (!isAllowlistedPathname(pathname)) {
    return null;
  }

  return `${pathname}${suffix}`;
}

/** Allowlisted `next` or the default home path. */
export function resolveAfterSignInPath(raw: string | null | undefined): string {
  return sanitizeNextPath(raw) ?? DEFAULT_AFTER_SIGN_IN_PATH;
}

export type PendingNavigateAction = {
  kind: "navigate";
  path: string;
};

/**
 * Builds the pending post-sign-in action from a raw `next` query value.
 * Unsafe values fall back to {@link DEFAULT_AFTER_SIGN_IN_PATH}.
 */
export function pendingActionFromNext(
  raw: string | null | undefined,
): PendingNavigateAction {
  return {
    kind: "navigate",
    path: resolveAfterSignInPath(raw),
  };
}

/**
 * Resumes a pending action after a successful sign-in (currently navigate only).
 * Returns the path that was resumed.
 */
export function resumePendingAction(
  action: PendingNavigateAction,
  navigate: (path: string) => void,
): string {
  navigate(action.path);
  return action.path;
}
