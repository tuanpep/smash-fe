/**
 * Typed auth client surface for the email-code + social sign-in flow.
 * smash-api / Better Auth is not wired yet — screens call this interface only.
 */

export type SendCodeResult =
  | { ok: true; resendCooldownSeconds: number }
  | { ok: false; error: "rate_limited"; retryAfterSeconds: number }
  | { ok: false; error: "network_error" };

export type VerifyCodeResult =
  | { ok: true }
  | { ok: false; error: "wrong"; attemptsLeft: number }
  | { ok: false; error: "expired" }
  | { ok: false; error: "locked"; retryAfterSeconds: number }
  | { ok: false; error: "network_error" };

export type ResendCodeResult =
  | { ok: true; resendCooldownSeconds: number }
  | { ok: false; error: "resend_limited"; retryAfterSeconds: number }
  | { ok: false; error: "network_error" };

export interface AuthClient {
  sendCode(input: { email: string }): Promise<SendCodeResult>;
  verifyCode(input: { email: string; code: string }): Promise<VerifyCodeResult>;
  resendCode(input: { email: string }): Promise<ResendCodeResult>;
  /** Absolute or path URL for Google OAuth start. */
  getGoogleAuthUrl(): string;
  /** Absolute or path URL for Facebook OAuth start. */
  getFacebookAuthUrl(): string;
}

export type AuthClientOverrides = {
  sendDelayMs?: number;
  verifyDelayMs?: number;
  resendDelayMs?: number;
  defaultResendCooldownSeconds?: number;
  sendCode?: AuthClient["sendCode"];
  verifyCode?: AuthClient["verifyCode"];
  resendCode?: AuthClient["resendCode"];
  getGoogleAuthUrl?: AuthClient["getGoogleAuthUrl"];
  getFacebookAuthUrl?: AuthClient["getFacebookAuthUrl"];
};

function delay(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Deterministic fake adapter for unit and e2e tests until smash-api exists.
 *
 * Email local-parts (before @) that steer send/resend:
 * - `rate` → rate_limited (retryAfterSeconds 90)
 * - `network` → network_error
 * - `resend-limit` → send ok; resend → resend_limited
 * - anything else → send/resend ok
 *
 * Codes for verify:
 * - `000000` → success
 * - `111111` → wrong (attemptsLeft decrements from 3)
 * - `222222` → expired
 * - `333333` → locked (retryAfterSeconds 120)
 * - anything else → wrong
 */
export function createFakeAuthClient(
  overrides: AuthClientOverrides = {},
): AuthClient {
  const attemptsLeftByEmail = new Map<string, number>();
  const sendDelayMs = overrides.sendDelayMs ?? 400;
  const verifyDelayMs = overrides.verifyDelayMs ?? 400;
  const resendDelayMs = overrides.resendDelayMs ?? 300;
  const defaultResendCooldownSeconds =
    overrides.defaultResendCooldownSeconds ?? 45;

  const base: AuthClient = {
    async sendCode({ email }) {
      await delay(sendDelayMs);
      const local = normalizeEmail(email).split("@")[0] ?? "";
      if (local === "rate") {
        return { ok: false, error: "rate_limited", retryAfterSeconds: 90 };
      }
      if (local === "network") {
        return { ok: false, error: "network_error" };
      }
      return { ok: true, resendCooldownSeconds: defaultResendCooldownSeconds };
    },

    async verifyCode({ email, code }) {
      await delay(verifyDelayMs);
      const key = normalizeEmail(email);
      if (code === "000000") {
        return { ok: true };
      }
      if (code === "222222") {
        return { ok: false, error: "expired" };
      }
      if (code === "333333") {
        return { ok: false, error: "locked", retryAfterSeconds: 120 };
      }
      const remaining = attemptsLeftByEmail.get(key) ?? 3;
      const next = Math.max(0, remaining - 1);
      attemptsLeftByEmail.set(key, next);
      if (next === 0 || code === "333333") {
        return { ok: false, error: "locked", retryAfterSeconds: 120 };
      }
      return { ok: false, error: "wrong", attemptsLeft: next };
    },

    async resendCode({ email }) {
      await delay(resendDelayMs);
      const local = normalizeEmail(email).split("@")[0] ?? "";
      if (local === "network") {
        return { ok: false, error: "network_error" };
      }
      if (local === "resend-limit") {
        return { ok: false, error: "resend_limited", retryAfterSeconds: 180 };
      }
      return { ok: true, resendCooldownSeconds: defaultResendCooldownSeconds };
    },

    getGoogleAuthUrl() {
      return "/auth/oauth/google";
    },

    getFacebookAuthUrl() {
      return "/auth/oauth/facebook";
    },
  };

  return {
    sendCode: overrides.sendCode ?? base.sendCode.bind(base),
    verifyCode: overrides.verifyCode ?? base.verifyCode.bind(base),
    resendCode: overrides.resendCode ?? base.resendCode.bind(base),
    getGoogleAuthUrl:
      overrides.getGoogleAuthUrl ?? base.getGoogleAuthUrl.bind(base),
    getFacebookAuthUrl:
      overrides.getFacebookAuthUrl ?? base.getFacebookAuthUrl.bind(base),
  };
}

/** App-wide default until a real Better Auth client is plugged in. */
export const authClient: AuthClient = createFakeAuthClient();
