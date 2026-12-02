import {
  initialsFromDisplayName,
  resolveDisplayName,
} from "@/modules/auth/lib/display-name";
import {
  pendingActionFromNext,
  resumePendingAction,
  type PendingNavigateAction,
} from "@/modules/auth/lib/next-path";

export type AuthSocialProvider = "google" | "facebook";

export type AuthUser = {
  id: string;
  email: string | null;
  emailVerified: boolean;
  /** Never derived from an email local-part. */
  displayName: string;
  /** Derived from displayName only. */
  initials: string;
  isAnonymous: boolean;
  isActive: boolean;
};

export type AuthSession = {
  user: AuthUser;
  expiresAt: string;
};

export type SendEmailCodeInput = {
  email: string;
  turnstileToken: string;
};

export type SendEmailCodeResult =
  | { ok: true; resendAvailableInSeconds: number }
  | {
      ok: false;
      error:
        | "rate_limited"
        | "captcha_failed"
        | "invalid_email"
        | "network_error"
        | "resend_limited";
      retryAfterSeconds?: number;
    };

export type VerifyEmailCodeInput = {
  email: string;
  code: string;
};

export type VerifyEmailCodeResult =
  | { ok: true; session: AuthSession }
  | {
      ok: false;
      error: "wrong_code" | "expired" | "locked" | "network_error";
      attemptsLeft?: number;
      retryAfterSeconds?: number;
    };

export type SocialSignInInput = {
  provider: AuthSocialProvider;
  /** Raw `next` query value; sanitized before use as callback path. */
  next?: string | null;
};

export type SocialSignInResult =
  | { ok: true; redirectUrl: string }
  | {
      ok: false;
      error: "cancelled" | "provider_error" | "no_email";
    };

export type BeginPendingSocialInput = {
  provider: AuthSocialProvider;
  /** Provider account id — never used as an email stand-in. */
  providerAccountId: string;
};

export type AttachEmailToPendingInput = {
  email: string;
  turnstileToken: string;
};

export type AttachEmailToPendingResult =
  | { ok: true; resendAvailableInSeconds: number; session: AuthSession }
  | {
      ok: false;
      error:
        | "rate_limited"
        | "captcha_failed"
        | "invalid_email"
        | "network_error"
        | "no_pending_identity";
      retryAfterSeconds?: number;
    };

/**
 * Small typed surface the UI talks to. Better Auth / smash-api adapters
 * will implement this later; tests use {@link createFakeAuthClient}.
 */
export type AuthClient = {
  getSession(): Promise<AuthSession | null>;
  sendEmailCode(input: SendEmailCodeInput): Promise<SendEmailCodeResult>;
  verifyEmailCode(input: VerifyEmailCodeInput): Promise<VerifyEmailCodeResult>;
  signInWithSocial(input: SocialSignInInput): Promise<SocialSignInResult>;
  /**
   * Facebook (or other untrusted provider) returned no email: create a
   * pending inactive identity. Join/host/follow stay blocked until an
   * email is verified by code (Auth C7 / D7).
   */
  beginPendingSocialIdentity(
    input: BeginPendingSocialInput,
  ): Promise<AuthSession>;
  /**
   * Attach an email to the current pending identity and send a code.
   * Does not activate the account — verifyEmailCode does.
   */
  attachEmailToPendingIdentity(
    input: AttachEmailToPendingInput,
  ): Promise<AttachEmailToPendingResult>;
  signOut(): Promise<void>;
  /** Absolute or path URL for Google OAuth start (sanitizes `next`). */
  getGoogleAuthUrl(next?: string | null): string;
  /** Absolute or path URL for Facebook OAuth start (sanitizes `next`). */
  getFacebookAuthUrl(next?: string | null): string;
};

export type FakeAuthClientOptions = {
  session?: AuthSession | null;
  /** Fixed OTP accepted by verifyEmailCode (default "123456"). */
  acceptCode?: string;
  /** Max wrong attempts before lock (default 5). */
  maxWrongAttempts?: number;
  sendDelayMs?: number;
  verifyDelayMs?: number;
  /** Default resend cooldown returned by a successful send (default 45). */
  defaultResendCooldownSeconds?: number;
};

export type FakeAuthClient = AuthClient & {
  /** Test helper: force the in-memory session. */
  setSession(session: AuthSession | null): void;
  /** Test helper: last social sign-in request. */
  lastSocialSignIn: SocialSignInInput | null;
  /** Test helper: last pending social provider account id. */
  lastPendingProviderAccountId: string | null;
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

function buildUser(
  partial: Partial<AuthUser> & Pick<AuthUser, "id">,
): AuthUser {
  const email = partial.email ?? null;
  const displayName = resolveDisplayName({
    name: partial.displayName,
    email,
    seed: partial.id,
  });
  return {
    id: partial.id,
    email,
    emailVerified: partial.emailVerified ?? Boolean(email),
    displayName,
    initials: initialsFromDisplayName(displayName),
    isAnonymous: partial.isAnonymous ?? false,
    isActive: partial.isActive ?? true,
  };
}

function socialRedirectUrl(
  provider: AuthSocialProvider,
  next: string | null | undefined,
): string {
  const action = pendingActionFromNext(next);
  return `/api/auth/fake/${provider}?callbackURL=${encodeURIComponent(action.path)}`;
}

/**
 * In-memory adapter for unit tests and UI development until Better Auth exists.
 *
 * Email local-parts that steer send:
 * - `rate` → rate_limited
 * - `network` → network_error
 * - `resend-limit` → resend_limited after the first successful send
 *
 * Codes for verify (in addition to `acceptCode`, default 123456):
 * - `000000` → success
 * - `111111` → wrong_code
 * - `222222` → expired
 * - `333333` → locked
 */
export function createFakeAuthClient(
  options: FakeAuthClientOptions = {},
): FakeAuthClient {
  let session: AuthSession | null = options.session ?? null;
  const acceptCode = options.acceptCode ?? "123456";
  const maxWrongAttempts = options.maxWrongAttempts ?? 5;
  const sendDelayMs = options.sendDelayMs ?? 400;
  const verifyDelayMs = options.verifyDelayMs ?? 400;
  const defaultResendCooldownSeconds =
    options.defaultResendCooldownSeconds ?? 45;
  const wrongAttemptsByEmail = new Map<string, number>();
  const sendCountByEmail = new Map<string, number>();
  let lastSocialSignIn: SocialSignInInput | null = null;
  let lastPendingProviderAccountId: string | null = null;
  let pendingProviderAccountId: string | null = null;

  return {
    get lastSocialSignIn() {
      return lastSocialSignIn;
    },
    get lastPendingProviderAccountId() {
      return lastPendingProviderAccountId;
    },
    setSession(next) {
      session = next;
      if (!next || next.user.isActive) {
        pendingProviderAccountId = null;
      }
    },
    async getSession() {
      return session;
    },
    async sendEmailCode(input) {
      await delay(sendDelayMs);
      if (!input.turnstileToken) {
        return { ok: false, error: "captcha_failed" };
      }
      if (!input.email.includes("@")) {
        return { ok: false, error: "invalid_email" };
      }

      const email = normalizeEmail(input.email);
      const local = email.split("@")[0] ?? "";
      if (local === "rate") {
        return { ok: false, error: "rate_limited", retryAfterSeconds: 90 };
      }
      if (local === "network") {
        return { ok: false, error: "network_error" };
      }

      if (local === "resend-limit") {
        return { ok: false, error: "resend_limited", retryAfterSeconds: 180 };
      }

      const prior = sendCountByEmail.get(email) ?? 0;
      sendCountByEmail.set(email, prior + 1);
      wrongAttemptsByEmail.set(email, 0);
      return {
        ok: true,
        resendAvailableInSeconds: defaultResendCooldownSeconds,
      };
    },
    async verifyEmailCode(input) {
      await delay(verifyDelayMs);
      const email = normalizeEmail(input.email);
      const wrongAttempts = wrongAttemptsByEmail.get(email) ?? 0;

      if (wrongAttempts >= maxWrongAttempts) {
        return { ok: false, error: "locked", retryAfterSeconds: 900 };
      }
      if (input.code === "222222") {
        return { ok: false, error: "expired" };
      }
      if (input.code === "333333") {
        return { ok: false, error: "locked", retryAfterSeconds: 120 };
      }

      const accepted = input.code === acceptCode || input.code === "000000";
      if (!accepted) {
        const nextWrong = wrongAttempts + 1;
        wrongAttemptsByEmail.set(email, nextWrong);
        const attemptsLeft = Math.max(0, maxWrongAttempts - nextWrong);
        if (attemptsLeft === 0) {
          return { ok: false, error: "locked", retryAfterSeconds: 900 };
        }
        return { ok: false, error: "wrong_code", attemptsLeft };
      }

      const existingId =
        session?.user.email === email || !session?.user.email
          ? (session?.user.id ?? `user_${email}`)
          : `user_${email}`;
      const user = buildUser({
        id: existingId,
        email,
        emailVerified: true,
        isActive: true,
        displayName: session?.user.displayName,
      });
      session = {
        user,
        expiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      };
      pendingProviderAccountId = null;
      wrongAttemptsByEmail.set(email, 0);
      return { ok: true, session };
    },
    async signInWithSocial(input) {
      lastSocialSignIn = input;
      return {
        ok: true,
        redirectUrl: socialRedirectUrl(input.provider, input.next),
      };
    },
    async beginPendingSocialIdentity(input) {
      lastPendingProviderAccountId = input.providerAccountId;
      pendingProviderAccountId = input.providerAccountId;
      // Provider account id is never used as an email stand-in.
      const user = buildUser({
        id: `pending_${input.provider}_${input.providerAccountId}`,
        email: null,
        emailVerified: false,
        isActive: false,
      });
      session = {
        user,
        expiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      };
      return session;
    },
    async attachEmailToPendingIdentity(input) {
      await delay(sendDelayMs);
      if (!pendingProviderAccountId || !session || session.user.isActive) {
        return { ok: false, error: "no_pending_identity" };
      }
      if (!input.turnstileToken) {
        return { ok: false, error: "captcha_failed" };
      }
      if (!input.email.includes("@")) {
        return { ok: false, error: "invalid_email" };
      }

      const email = normalizeEmail(input.email);
      const local = email.split("@")[0] ?? "";
      if (local === "rate") {
        return { ok: false, error: "rate_limited", retryAfterSeconds: 90 };
      }
      if (local === "network") {
        return { ok: false, error: "network_error" };
      }

      const user = buildUser({
        id: session.user.id,
        email,
        emailVerified: false,
        isActive: false,
        displayName: session.user.displayName,
      });
      session = {
        user,
        expiresAt: session.expiresAt,
      };
      wrongAttemptsByEmail.set(email, 0);
      const prior = sendCountByEmail.get(email) ?? 0;
      sendCountByEmail.set(email, prior + 1);
      return {
        ok: true,
        resendAvailableInSeconds: defaultResendCooldownSeconds,
        session,
      };
    },
    async signOut() {
      session = null;
      pendingProviderAccountId = null;
    },
    getGoogleAuthUrl(next) {
      return socialRedirectUrl("google", next);
    },
    getFacebookAuthUrl(next) {
      return socialRedirectUrl("facebook", next);
    },
  };
}

/**
 * After a successful sign-in, resume the pending `next` destination.
 * Unsafe `next` values fall back to `/` via {@link sanitizeNextPath}.
 */
export function resumeAfterSignIn(
  next: string | null | undefined,
  navigate: (path: string) => void,
): PendingNavigateAction {
  const action = pendingActionFromNext(next);
  resumePendingAction(action, navigate);
  return action;
}

/** App-wide default until a real Better Auth client is plugged in. */
export const authClient: AuthClient = createFakeAuthClient();
