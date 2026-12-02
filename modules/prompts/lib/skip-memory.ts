/** Default snooze for suggested prompts (spec: 7 days). */
export const PROMPT_SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

export type PromptField =
  "level" | "area_code" | "display_name" | "avatar_url" | "host_intro";

export type SkipMemoryEntry = {
  field: PromptField;
  /** Unix ms when the snooze ends. Infinity means permanent (host intro). */
  until: number;
};

export function isSkipped(
  entry: SkipMemoryEntry | null | undefined,
  now: number = Date.now(),
): boolean {
  if (!entry) {
    return false;
  }
  return entry.until > now;
}

export function snoozeUntil(
  now: number = Date.now(),
  durationMs: number = PROMPT_SNOOZE_MS,
): number {
  return now + durationMs;
}

export function permanentUntil(): number {
  return Number.POSITIVE_INFINITY;
}
