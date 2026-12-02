import type { AuthUser } from "../client";

/**
 * Member write actions (join, host, follow) require an active account
 * with a verified email (Auth C7 / D7 — inactive until code verification).
 */
export function canPerformMemberActions(
  user: AuthUser | null | undefined,
): boolean {
  if (!user) return false;
  return user.isActive && user.emailVerified && Boolean(user.email);
}
