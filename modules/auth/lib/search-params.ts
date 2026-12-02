import { createLoader, parseAsString } from "nuqs/server";

/**
 * Auth route search params. `next` is the raw post-login intent;
 * always pass it through `sanitizeNextPath` / `resolveAfterSignInPath`
 * before navigating (see FE-12 / Security B6).
 */
export const authSearchParams = {
  next: parseAsString,
  email: parseAsString,
};

export const loadAuthSearchParams = createLoader(authSearchParams);
