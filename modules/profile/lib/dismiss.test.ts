import { describe, expect, test } from "vitest";

import {
  createLocalCompletenessDismissStore,
  isCompletenessCardHidden,
} from "./dismiss";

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
});
