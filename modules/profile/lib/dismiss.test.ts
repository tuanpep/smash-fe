import { afterEach, describe, expect, test, vi } from "vitest";

import {
  createLocalCompletenessDismissStore,
  createMemoryCompletenessDismissStore,
  isCompletenessCardHidden,
} from "./dismiss";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("completeness dismiss store", () => {
  test("remembers dismiss for the configured hide window", () => {
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    };

    const store = createLocalCompletenessDismissStore(storage);
    const now = Date.UTC(2026, 0, 1);
    expect(isCompletenessCardHidden(store, "u1", now)).toBe(false);

    store.dismiss("u1", 14, now);
    expect(isCompletenessCardHidden(store, "u1", now + 1)).toBe(true);
    expect(
      isCompletenessCardHidden(store, "u1", now + 14 * 24 * 60 * 60 * 1000 + 1),
    ).toBe(false);
  });

  test("falls back to memory when localStorage throws on access", () => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException(
          "Access is denied for this document.",
          "SecurityError",
        );
      },
    });

    expect(() => createLocalCompletenessDismissStore()).not.toThrow();
    const store = createLocalCompletenessDismissStore();
    const now = Date.UTC(2026, 0, 1);
    store.dismiss("u-blocked", 14, now);
    expect(isCompletenessCardHidden(store, "u-blocked", now + 1)).toBe(true);
  });

  test("memory store keeps dismiss state without touching localStorage", () => {
    const store = createMemoryCompletenessDismissStore();
    const now = Date.UTC(2026, 5, 1);
    store.dismiss("u2", 7, now);
    expect(isCompletenessCardHidden(store, "u2", now + 1000)).toBe(true);
    store.clear("u2");
    expect(isCompletenessCardHidden(store, "u2", now + 1000)).toBe(false);
  });
});
