import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod/v4";

const isDev = process.env.NODE_ENV === "development";
const isTest = process.env.NODE_ENV === "test";

const facebookLoginEnabled =
  process.env.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED === "true";

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]),
    AUTH_SECRET:
      isDev || isTest
        ? z
            .string()
            .min(32)
            .default("dev-secret-at-least-32-chars-long-for-local-development")
        : z.string().min(32),
    GOOGLE_CLIENT_ID:
      isDev || isTest
        ? z.string().min(1).default("dev-google-client-id")
        : z.string().min(1),
    GOOGLE_CLIENT_SECRET:
      isDev || isTest
        ? z.string().min(1).default("dev-google-client-secret")
        : z.string().min(1),
    FACEBOOK_CLIENT_ID: facebookLoginEnabled
      ? isDev || isTest
        ? z.string().min(1).default("dev-facebook-client-id")
        : z.string().min(1)
      : z.string().optional(),
    FACEBOOK_CLIENT_SECRET: facebookLoginEnabled
      ? isDev || isTest
        ? z.string().min(1).default("dev-facebook-client-secret")
        : z.string().min(1)
      : z.string().optional(),
    TURNSTILE_SECRET_KEY:
      isDev || isTest
        ? z.string().min(1).default("1x0000000000000000000000000000000AA")
        : z.string().min(1),
    INTERNAL_HMAC_SECRET:
      isDev || isTest
        ? z
            .string()
            .min(32)
            .default("dev-hmac-secret-at-least-32-chars-long-for-local")
        : z.string().min(32),
  },
  client: {
    NEXT_PUBLIC_API_BASE_URL:
      isDev || isTest
        ? z.string().url().default("http://localhost:3001")
        : z.string().url(),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY:
      isDev || isTest
        ? z.string().min(1).default("1x00000000000000000000AA")
        : z.string().min(1),
    NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((val) => val === "true"),
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED:
      process.env.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED,
  },
  skipValidation: false,
  emptyStringAsUndefined: true,
  onValidationError: (error) => {
    const failedVars: string[] = [];

    // Extract variable names from the zod error array
    if (Array.isArray(error)) {
      error.forEach((err) => {
        if (err.path && err.path.length > 0) {
          failedVars.push(err.path[0] as string);
        }
      });
    }

    if (failedVars.length > 0) {
      throw new Error(
        `Invalid environment variables: ${failedVars.join(", ")}. Check your environment configuration.`,
      );
    }

    // If we can't extract variable names, throw the original error
    throw error;
  },
});
