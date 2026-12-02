const STORAGE_PREFIX = "smash.profile.completeness.dismissed.";

export type CompletenessDismissStore = {
  getDismissedUntil(userId: string): number | null;
  dismiss(userId: string, hideDays: number, nowMs?: number): void;
  clear(userId: string): void;
};

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

/** localStorage-backed dismiss memory (14 days per theme.other.completenessCardHideDays). */
export function createLocalCompletenessDismissStore(
  storage: Pick<
    Storage,
    "getItem" | "setItem" | "removeItem"
  > = globalThis.localStorage,
): CompletenessDismissStore {
  return {
    getDismissedUntil(userId) {
      try {
        const raw = storage.getItem(storageKey(userId));
        if (!raw) return null;
        const until = Number(raw);
        return Number.isFinite(until) ? until : null;
      } catch {
        return null;
      }
    },
    dismiss(userId, hideDays, nowMs = Date.now()) {
      const until = nowMs + hideDays * 24 * 60 * 60 * 1000;
      try {
        storage.setItem(storageKey(userId), String(until));
      } catch {
        // Ignore quota / private mode failures; card may reappear.
      }
    },
    clear(userId) {
      try {
        storage.removeItem(storageKey(userId));
      } catch {
        // ignore
      }
    },
  };
}

export function isCompletenessCardHidden(
  store: CompletenessDismissStore,
  userId: string,
  nowMs = Date.now(),
): boolean {
  const until = store.getDismissedUntil(userId);
  return until != null && until > nowMs;
}
