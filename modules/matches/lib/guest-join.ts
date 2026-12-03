export const GUEST_HOLD_MS = 10 * 60 * 1000;
export const GUEST_MAX_WRONG = 5;

export type GuestJoinState =
  | { status: "closed" }
  | { status: "form" }
  | {
      status: "code";
      name: string;
      email: string;
      expiresAt: number;
      attemptsLeft: number;
    }
  | { status: "joined"; name: string; email: string }
  | { status: "expired" }
  | { status: "full" }
  | { status: "attempts_out" }
  | { status: "cancelled"; late: boolean };

export type GuestJoinEvent =
  | { type: "open" }
  | { type: "close" }
  | { type: "change_email" }
  | {
      type: "start_hold";
      name: string;
      email: string;
      now: number;
      full: boolean;
    }
  | { type: "wrong_code"; now: number }
  | { type: "correct_code"; now: number }
  | { type: "tick"; now: number }
  | { type: "cancel"; late: boolean }
  | { type: "rejoin" };

/**
 * Guest hold → code → join. Wrong codes release the spot after 5 attempts.
 * Any other code is checked by {@link guestCodeResult} before this reducer runs.
 */
export function reduceGuestJoin(
  state: GuestJoinState,
  event: GuestJoinEvent,
): GuestJoinState {
  switch (event.type) {
    case "open":
    case "rejoin":
      return { status: "form" };
    case "close":
      return { status: "closed" };
    case "change_email":
      if (state.status === "code") {
        return { status: "form" };
      }
      return state;
    case "start_hold":
      if (event.full) {
        return { status: "full" };
      }
      return {
        status: "code",
        name: event.name,
        email: event.email,
        expiresAt: event.now + GUEST_HOLD_MS,
        attemptsLeft: GUEST_MAX_WRONG,
      };
    case "tick":
      if (state.status === "code" && event.now >= state.expiresAt) {
        return { status: "expired" };
      }
      return state;
    case "wrong_code":
      if (state.status !== "code") {
        return state;
      }
      if (event.now >= state.expiresAt) {
        return { status: "expired" };
      }
      if (state.attemptsLeft <= 1) {
        return { status: "attempts_out" };
      }
      return { ...state, attemptsLeft: state.attemptsLeft - 1 };
    case "correct_code":
      if (state.status !== "code") {
        return state;
      }
      if (event.now >= state.expiresAt) {
        return { status: "expired" };
      }
      return { status: "joined", name: state.name, email: state.email };
    case "cancel":
      if (state.status !== "joined") {
        return state;
      }
      return { status: "cancelled", late: event.late };
    default:
      return state;
  }
}

/** Same accept list as the auth fake adapter (`000000` and `123456`). */
export function guestCodeResult(code: string): "ok" | "wrong" {
  if (code === "000000" || code === "123456") {
    return "ok";
  }
  return "wrong";
}
