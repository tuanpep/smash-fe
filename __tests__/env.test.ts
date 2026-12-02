// @vitest-environment node
import { expect, test, describe, beforeEach, afterEach, it, vi } from "vitest";

describe("environment configuration", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("loads successfully in development with defaults", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const { env } = await import("../lib/env");
    expect(env.NODE_ENV).toBe("development");
    expect(env.AUTH_SECRET).toBe(
      "dev-secret-at-least-32-chars-long-for-local-development",
    );
    expect(env.NEXT_PUBLIC_API_BASE_URL).toBe("http://localhost:3001");
  });

  test("loads successfully in test with defaults", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const { env } = await import("../lib/env");
    expect(env.NODE_ENV).toBe("test");
    expect(env.GOOGLE_CLIENT_ID).toBe("dev-google-client-id");
  });

  describe("production validation", () => {
    const validProductionEnv = {
      NODE_ENV: "production",
      AUTH_SECRET: "production-secret-at-least-32-chars-long",
      GOOGLE_CLIENT_ID: "prod-google-client-id",
      GOOGLE_CLIENT_SECRET: "prod-google-client-secret",
      TURNSTILE_SECRET_KEY: "prod-turnstile-secret",
      INTERNAL_HMAC_SECRET: "prod-hmac-secret-at-least-32-chars-long",
      NEXT_PUBLIC_API_BASE_URL: "https://api.example.com",
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: "prod-turnstile-site-key",
      NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED: "false",
    };

    it.each([
      ["AUTH_SECRET"],
      ["GOOGLE_CLIENT_ID"],
      ["GOOGLE_CLIENT_SECRET"],
      ["TURNSTILE_SECRET_KEY"],
      ["INTERNAL_HMAC_SECRET"],
      ["NEXT_PUBLIC_API_BASE_URL"],
      ["NEXT_PUBLIC_TURNSTILE_SITE_KEY"],
    ])("fails fast when %s is missing in production", async (missingVar) => {
      const env = { ...validProductionEnv };
      delete env[missingVar as keyof typeof env];
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      await expect(import("../lib/env")).rejects.toThrow(
        new RegExp(missingVar),
      );
    });

    test("accepts valid production environment with all required variables", async () => {
      Object.entries(validProductionEnv).forEach(([key, value]) =>
        vi.stubEnv(key, value),
      );

      const { env } = await import("../lib/env");
      expect(env.NODE_ENV).toBe("production");
      expect(env.AUTH_SECRET).toBe("production-secret-at-least-32-chars-long");
      expect(env.NEXT_PUBLIC_API_BASE_URL).toBe("https://api.example.com");
    });

    test("rejects AUTH_SECRET with less than 32 characters", async () => {
      const env = {
        ...validProductionEnv,
        AUTH_SECRET: "short-secret-31-chars-long!!",
      };
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      await expect(import("../lib/env")).rejects.toThrow(/AUTH_SECRET/);
    });

    test("accepts AUTH_SECRET with exactly 32 characters", async () => {
      const env = {
        ...validProductionEnv,
        AUTH_SECRET: "exactly-32-characters-long-ok!!!",
      };
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      const { env: loadedEnv } = await import("../lib/env");
      expect(loadedEnv.AUTH_SECRET).toBe("exactly-32-characters-long-ok!!!");
    });

    test("rejects INTERNAL_HMAC_SECRET with less than 32 characters", async () => {
      const env = {
        ...validProductionEnv,
        INTERNAL_HMAC_SECRET: "short-hmac-31-chars-long!!!",
      };
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      await expect(import("../lib/env")).rejects.toThrow(
        /INTERNAL_HMAC_SECRET/,
      );
    });

    test("accepts INTERNAL_HMAC_SECRET with exactly 32 characters", async () => {
      const env = {
        ...validProductionEnv,
        INTERNAL_HMAC_SECRET: "exactly-32-characters-long-ok!!!",
      };
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      const { env: loadedEnv } = await import("../lib/env");
      expect(loadedEnv.INTERNAL_HMAC_SECRET).toBe(
        "exactly-32-characters-long-ok!!!",
      );
    });

    test("rejects invalid URL for NEXT_PUBLIC_API_BASE_URL", async () => {
      const env = {
        ...validProductionEnv,
        NEXT_PUBLIC_API_BASE_URL: "not-a-valid-url",
      };
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      await expect(import("../lib/env")).rejects.toThrow(
        /NEXT_PUBLIC_API_BASE_URL/,
      );
    });

    test("accepts Facebook credentials when feature flag is false", async () => {
      const env: Record<string, string> = {
        ...validProductionEnv,
        NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED: "false",
      };
      delete env.FACEBOOK_CLIENT_ID;
      delete env.FACEBOOK_CLIENT_SECRET;
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      const { env: loadedEnv } = await import("../lib/env");
      expect(loadedEnv.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED).toBe(false);
    });

    test("requires Facebook credentials when feature flag is true", async () => {
      const env: Record<string, string> = {
        ...validProductionEnv,
        NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED: "true",
      };
      delete env.FACEBOOK_CLIENT_ID;
      delete env.FACEBOOK_CLIENT_SECRET;
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      await expect(import("../lib/env")).rejects.toThrow(/FACEBOOK_CLIENT_ID/);
    });

    test("transforms NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED from 'true' to boolean true", async () => {
      const env = {
        ...validProductionEnv,
        NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED: "true",
        FACEBOOK_CLIENT_ID: "prod-facebook-client-id",
        FACEBOOK_CLIENT_SECRET: "prod-facebook-client-secret",
      };
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      const { env: loadedEnv } = await import("../lib/env");
      expect(loadedEnv.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED).toBe(true);
    });

    test("transforms NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED from 'false' to boolean false", async () => {
      const env = {
        ...validProductionEnv,
        NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED: "false",
      };
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      const { env: loadedEnv } = await import("../lib/env");
      expect(loadedEnv.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED).toBe(false);
    });

    test("rejects invalid NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED value", async () => {
      const env = {
        ...validProductionEnv,
        NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED: "yes",
      };
      Object.entries(env).forEach(([key, value]) => vi.stubEnv(key, value));

      await expect(import("../lib/env")).rejects.toThrow(
        /NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED/,
      );
    });
  });
});
