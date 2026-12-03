const DAY_MS = 24 * 60 * 60 * 1000;
export const GUEST_EMAIL_VISIBLE_MS = 7 * DAY_MS;
const LATE_CANCEL_MS = 2 * 60 * 60 * 1000;

export type GuestEmailVisibility = "open" | "expiring" | "masked";

export type CancelTiming = "open" | "late" | "started";

export function emailHideAt(endsAt: string): number {
  return Date.parse(endsAt) + GUEST_EMAIL_VISIBLE_MS;
}

/**
 * Hosts see guest emails until 7 days after the match ends.
 * After the match ends, and before that deadline, the address is expiring.
 */
export function guestEmailVisibility(
  endsAt: string,
  now: number,
): GuestEmailVisibility {
  const end = Date.parse(endsAt);
  if (Number.isNaN(end)) {
    return "masked";
  }
  const hideAt = end + GUEST_EMAIL_VISIBLE_MS;
  if (now >= hideAt) {
    return "masked";
  }
  if (now >= end) {
    return "expiring";
  }
  return "open";
}

export function cancelTiming(startsAtMs: number, now: number): CancelTiming {
  if (now >= startsAtMs) {
    return "started";
  }
  if (startsAtMs - now < LATE_CANCEL_MS) {
    return "late";
  }
  return "open";
}
