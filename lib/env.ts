import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod/v4";

const isDev = process.env.NODE_ENV === "development";
const isTest = process.env.NODE_ENV === "test";

const facebookLoginEnabled =
  process.env.NEXT_PUBLIC_FACEBOOK_LOGIN_ENABLED === "true";

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]),
    AUTH_SECRET: z
      .string()
      .min(32)
      .default(
        isDev || isTest
          ? "dev-secret-at-least-32-chars-long-for-local-development"
          : "",
      ),
    GOOGLE_CLIENT_ID: z
      .string()
      .min(1)
      .default(isDev || isTest ? "dev-google-client-id" : ""),
    GOOGLE_CLIENT_SECRET: z
      .string()
      .min(1)
      .default(isDev || isTest ? "dev-google-client-secret" : ""),
    FACEBOOK_CLIENT_ID: facebookLoginEnabled
      ? z
          .string()
          .min(1)
          .default(isDev || isTest ? "dev-facebook-client-id" : "")
      : z.string().optional(),
    FACEBOOK_CLIENT_SECRET: facebookLoginEnabled
      ? z
          .string()
          .min(1)
          .default(isDev || isTest ? "dev-facebook-client-secret" : "")
      : z.string().optional(),
    TURNSTILE_SECRET_KEY: z
      .string()
      .min(1)
      .default(isDev || isTest ? "1x0000000000000000000000000000000AA" : ""),
    INTERNAL_HMAC_SECRET: z
      .string()
      .min(32)
      .default(
        isDev || isTest
          ? "dev-hmac-secret-at-least-32-chars-long-for-local"
          : "",
      ),
  },
  client: {
    NEXT_PUBLIC_API_BASE_URL: z
      .string()
      .url()
      .default(isDev || isTest ? "http://localhost:3001" : ""),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z
      .string()
      .min(1)
      .default(isDev || isTest ? "1x00000000000000000000AA" : ""),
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
});
