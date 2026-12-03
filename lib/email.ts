import { z } from "zod/v4";

const emailSchema = z.email();

export type EmailValidation = "ok" | "required" | "invalid";

export function validateEmail(raw: string): EmailValidation {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return "required";
  const parsed = emailSchema.safeParse(trimmed);
  return parsed.success ? "ok" : "invalid";
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}
