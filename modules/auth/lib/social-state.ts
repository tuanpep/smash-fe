/**
 * Screen 03 social failure states (FE-13).
 * Values are URL-safe and match the design pack ids.
 */
export const SOCIAL_FAILURE_STATES = [
  "google-cancelled",
  "google-error",
  "facebook-cancelled",
  "facebook-no-email",
] as const;

export type SocialFailureState = (typeof SOCIAL_FAILURE_STATES)[number];

export function parseSocialFailureState(
  raw: string | null | undefined,
): SocialFailureState | null {
  if (!raw) return null;
  return (SOCIAL_FAILURE_STATES as readonly string[]).includes(raw)
    ? (raw as SocialFailureState)
    : null;
}

export function socialProviderForState(
  state: SocialFailureState,
): "google" | "facebook" {
  return state.startsWith("facebook") ? "facebook" : "google";
}

/** next-intl key under Auth.social for the document / page title. */
export function socialFailureTitleKey(
  state: SocialFailureState,
): "googleCancelled" | "googleError" | "facebookCancelled" | "addEmailTitle" {
  switch (state) {
    case "google-cancelled":
      return "googleCancelled";
    case "google-error":
      return "googleError";
    case "facebook-cancelled":
      return "facebookCancelled";
    case "facebook-no-email":
      return "addEmailTitle";
  }
}
