const STORAGE_PREFIX = "smash.profile.completeness.dismissed.";

export type CompletenessDismissStore = {
  getDismissedUntil(userId: string): number | null;
  dismiss(userId: string, hideDays: number, nowMs?: number): void;
  clear(userId: string): void;
};

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

/** In-memory fallback when localStorage is unavailable or throws. */
export function createMemoryCompletenessDismissStore(): CompletenessDismissStore {
  const memory = new Map<string, string>();
  return {
    getDismissedUntil(userId) {
      const raw = memory.get(storageKey(userId));
      if (!raw) return null;
      const until = Number(raw);
      return Number.isFinite(until) ? until : null;
    },
    dismiss(userId, hideDays, nowMs = Date.now()) {
      const until = nowMs + hideDays * 24 * 60 * 60 * 1000;
      memory.set(storageKey(userId), String(until));
    },
    clear(userId) {
      memory.delete(storageKey(userId));
    },
  };
}

function tryGetLocalStorage(): StorageLike | null {
  try {
    const storage = globalThis.localStorage;
    // Probe read — some environments throw only on access/use.
    storage.getItem(`${STORAGE_PREFIX}__probe`);
    return storage;
  } catch {
    return null;
  }
}

function bindStorage(storage: StorageLike): CompletenessDismissStore {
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

/**
 * Prefers localStorage; falls back to memory if storage is missing or throws
 * (e.g. SecurityError when storage is blocked). Never reads localStorage in a
 * default parameter — that would throw at call sites before try/catch.
 */
export function createLocalCompletenessDismissStore(
  storage?: StorageLike | null,
): CompletenessDismissStore {
  const resolved = storage === undefined ? tryGetLocalStorage() : storage;
  if (!resolved) {
    return createMemoryCompletenessDismissStore();
  }
  return bindStorage(resolved);
}

export function isCompletenessCardHidden(
  store: CompletenessDismissStore,
  userId: string,
  nowMs = Date.now(),
): boolean {
  const until = store.getDismissedUntil(userId);
  return until != null && until > nowMs;
}
