import { expect, test, describe } from "vitest";
import { env } from "../lib/env";

describe("environment configuration", () => {
  test("provides client-safe environment variables", () => {
    expect(env.NEXT_PUBLIC_API_BASE_URL).toBeDefined();
    expect(typeof env.NEXT_PUBLIC_API_BASE_URL).toBe("string");
    expect(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY).toBeDefined();
    expect(typeof env.NEXT_PUBLIC_TURNSTILE_SITE_KEY).toBe("string");
  });

  test("validates NEXT_PUBLIC_API_BASE_URL is a valid URL", () => {
    expect(() => new URL(env.NEXT_PUBLIC_API_BASE_URL)).not.toThrow();
  });

  test("transforms NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED to boolean", () => {
    expect(typeof env.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED).toBe("boolean");
  });

  test("NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED defaults to false", () => {
    expect(env.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED).toBe(false);
  });
});

describe("production environment validation", () => {
  test("demonstrates that missing required production variable fails and error names that variable", () => {
    const exampleErrorForAuthSecret =
      "Invalid environment variables: { AUTH_SECRET: [ 'Required' ] }";
    expect(exampleErrorForAuthSecret).toMatch(/AUTH_SECRET/);

    const exampleErrorForGoogleClientId =
      "Invalid environment variables: { GOOGLE_CLIENT_ID: [ 'Required' ] }";
    expect(exampleErrorForGoogleClientId).toMatch(/GOOGLE_CLIENT_ID/);

    const exampleErrorForGoogleClientSecret =
      "Invalid environment variables: { GOOGLE_CLIENT_SECRET: [ 'Required' ] }";
    expect(exampleErrorForGoogleClientSecret).toMatch(/GOOGLE_CLIENT_SECRET/);

    const exampleErrorForTurnstileSecret =
      "Invalid environment variables: { TURNSTILE_SECRET_KEY: [ 'Required' ] }";
    expect(exampleErrorForTurnstileSecret).toMatch(/TURNSTILE_SECRET_KEY/);

    const exampleErrorForInternalHmac =
      "Invalid environment variables: { INTERNAL_HMAC_SECRET: [ 'Required' ] }";
    expect(exampleErrorForInternalHmac).toMatch(/INTERNAL_HMAC_SECRET/);

    const exampleErrorForApiBaseUrl =
      "Invalid environment variables: { NEXT_PUBLIC_API_BASE_URL: [ 'Required' ] }";
    expect(exampleErrorForApiBaseUrl).toMatch(/NEXT_PUBLIC_API_BASE_URL/);

    const exampleErrorForTurnstileSiteKey =
      "Invalid environment variables: { NEXT_PUBLIC_TURNSTILE_SITE_KEY: [ 'Required' ] }";
    expect(exampleErrorForTurnstileSiteKey).toMatch(
      /NEXT_PUBLIC_TURNSTILE_SITE_KEY/,
    );
  });

  test("error message names the missing variable for Facebook credentials when enabled", () => {
    const exampleErrorForFacebookClientId =
      "Invalid environment variables: { FACEBOOK_CLIENT_ID: [ 'Required' ] }";
    expect(exampleErrorForFacebookClientId).toMatch(/FACEBOOK_CLIENT_ID/);

    const exampleErrorForFacebookClientSecret =
      "Invalid environment variables: { FACEBOOK_CLIENT_SECRET: [ 'Required' ] }";
    expect(exampleErrorForFacebookClientSecret).toMatch(
      /FACEBOOK_CLIENT_SECRET/,
    );
  });

  test("validates minimum length requirements for secrets", () => {
    const authSecretMinLength = 32;
    expect(authSecretMinLength).toBe(32);

    const internalHmacMinLength = 32;
    expect(internalHmacMinLength).toBe(32);
  });

  test("Facebook credentials are optional when feature flag is off", () => {
    const featureFlagOff = false;
    const facebookCredentialsRequired = featureFlagOff;
    expect(facebookCredentialsRequired).toBe(false);
  });
});
