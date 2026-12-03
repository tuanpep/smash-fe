import { describe, expect, test } from "vitest";

import {
  guestCodeResult,
  reduceGuestJoin,
  type GuestJoinState,
} from "./guest-join";

const now = Date.parse("2026-06-01T12:00:00.000Z");

function holding(): GuestJoinState {
  return reduceGuestJoin(
    { status: "form" },
    {
      type: "start_hold",
      name: "Lan",
      email: "lan@example.com",
      now,
      full: false,
    },
  );
}

describe("reduceGuestJoin", () => {
  test("opens the form and starts a hold", () => {
    const opened = reduceGuestJoin({ status: "closed" }, { type: "open" });
    expect(opened).toEqual({ status: "form" });
    const code = holding();
    expect(code.status).toBe("code");
    if (code.status === "code") {
      expect(code.attemptsLeft).toBe(5);
      expect(code.expiresAt).toBe(now + 10 * 60 * 1000);
    }
  });

  test("goes full when the match has no spots", () => {
    expect(
      reduceGuestJoin(
        { status: "form" },
        {
          type: "start_hold",
          name: "Lan",
          email: "lan@example.com",
          now,
          full: true,
        },
      ),
    ).toEqual({ status: "full" });
  });

  test("releases the spot after five wrong codes", () => {
    let state = holding();
    for (let attempt = 0; attempt < 4; attempt += 1) {
      state = reduceGuestJoin(state, { type: "wrong_code", now });
      expect(state.status).toBe("code");
    }
    state = reduceGuestJoin(state, { type: "wrong_code", now });
    expect(state).toEqual({ status: "attempts_out" });
  });

  test("joins on a correct code and can cancel late", () => {
    const joined = reduceGuestJoin(holding(), { type: "correct_code", now });
    expect(joined).toEqual({
      status: "joined",
      name: "Lan",
      email: "lan@example.com",
    });
    expect(reduceGuestJoin(joined, { type: "cancel", late: true })).toEqual({
      status: "cancelled",
      late: true,
    });
  });

  test("expires the hold when time runs out", () => {
    const state = holding();
    const later = state.status === "code" ? state.expiresAt : now;
    expect(reduceGuestJoin(state, { type: "tick", now: later })).toEqual({
      status: "expired",
    });
  });

  test("accepts the same demo codes as email sign-in", () => {
    expect(guestCodeResult("000000")).toBe("ok");
    expect(guestCodeResult("123456")).toBe("ok");
    expect(guestCodeResult("111111")).toBe("wrong");
  });
});
