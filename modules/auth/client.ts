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
      error: "rate_limited" | "captcha_failed" | "invalid_email";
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
      error: "wrong_code" | "expired" | "locked";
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

/**
 * Small typed surface the UI talks to. Better Auth / smash-api adapters
 * will implement this later; tests use {@link createFakeAuthClient}.
 */
export type AuthClient = {
  getSession(): Promise<AuthSession | null>;
  sendEmailCode(input: SendEmailCodeInput): Promise<SendEmailCodeResult>;
  verifyEmailCode(input: VerifyEmailCodeInput): Promise<VerifyEmailCodeResult>;
  signInWithSocial(input: SocialSignInInput): Promise<SocialSignInResult>;
  signOut(): Promise<void>;
};

export type FakeAuthClientOptions = {
  session?: AuthSession | null;
  /** Fixed OTP accepted by verifyEmailCode (default "123456"). */
  acceptCode?: string;
  /** Max wrong attempts before lock (default 5). */
  maxWrongAttempts?: number;
};

export type FakeAuthClient = AuthClient & {
  /** Test helper: force the in-memory session. */
  setSession(session: AuthSession | null): void;
  /** Test helper: last social sign-in request. */
  lastSocialSignIn: SocialSignInInput | null;
};

function buildUser(
  partial: Partial<AuthUser> & Pick<AuthUser, "id">,
): AuthUser {
  const email = partial.email ?? null;
  const displayName = resolveDisplayName({
    name: partial.displayName,
    email,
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

/**
 * In-memory adapter for unit tests and UI development until Better Auth exists.
 */
export function createFakeAuthClient(
  options: FakeAuthClientOptions = {},
): FakeAuthClient {
  let session: AuthSession | null = options.session ?? null;
  const acceptCode = options.acceptCode ?? "123456";
  const maxWrongAttempts = options.maxWrongAttempts ?? 5;
  let wrongAttempts = 0;
  let lastSocialSignIn: SocialSignInInput | null = null;

  return {
    get lastSocialSignIn() {
      return lastSocialSignIn;
    },
    setSession(next) {
      session = next;
    },
    async getSession() {
      return session;
    },
    async sendEmailCode(input) {
      if (!input.turnstileToken) {
        return { ok: false, error: "captcha_failed" };
      }
      if (!input.email.includes("@")) {
        return { ok: false, error: "invalid_email" };
      }
      wrongAttempts = 0;
      return { ok: true, resendAvailableInSeconds: 60 };
    },
    async verifyEmailCode(input) {
      if (wrongAttempts >= maxWrongAttempts) {
        return { ok: false, error: "locked", retryAfterSeconds: 900 };
      }
      if (input.code !== acceptCode) {
        wrongAttempts += 1;
        const attemptsLeft = Math.max(0, maxWrongAttempts - wrongAttempts);
        if (attemptsLeft === 0) {
          return { ok: false, error: "locked", retryAfterSeconds: 900 };
        }
        return { ok: false, error: "wrong_code", attemptsLeft };
      }

      const user = buildUser({
        id: `user_${input.email}`,
        email: input.email,
        emailVerified: true,
      });
      session = {
        user,
        expiresAt: new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      };
      wrongAttempts = 0;
      return { ok: true, session };
    },
    async signInWithSocial(input) {
      lastSocialSignIn = input;
      const action = pendingActionFromNext(input.next);
      // Fake adapter does not hit a real provider; expose the sanitized callback.
      return {
        ok: true,
        redirectUrl: `/api/auth/fake/${input.provider}?callbackURL=${encodeURIComponent(action.path)}`,
      };
    },
    async signOut() {
      session = null;
    },
  };
}

/**
 * After a successful sign-in, resume the pending `next` destination.
 * Unsafe `next` values fall back to `/`.
 */
export function resumeAfterSignIn(
  next: string | null | undefined,
  navigate: (path: string) => void,
): PendingNavigateAction {
  const action = pendingActionFromNext(next);
  resumePendingAction(action, navigate);
  return action;
}
