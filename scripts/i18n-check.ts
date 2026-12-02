#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Messages = Record<string, unknown>;

const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const RESET = "\x1b[0m";

function log(message: string, color = RESET) {
  console.log(`${color}${message}${RESET}`);
}

function readMessages(lang: string): Messages {
  const path = join(process.cwd(), "messages", `${lang}.json`);
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch (error) {
    log(`Error reading ${path}: ${error}`, RED);
    process.exit(1);
  }
}

function extractKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) {
    return [prefix];
  }

  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      keys.push(...extractKeys(value, path));
    } else {
      keys.push(path);
    }
  }
  return keys;
}

function extractICUVariables(text: string): string[] {
  const matches = text.matchAll(/\{(\w+)(?:,\s*\w+)?(?:,\s*[^}]+)?\}/g);
  return Array.from(matches, (m) => m[1]);
}

function getValue(obj: Messages, path: string): unknown {
  return path.split(".").reduce((acc: unknown, key) => {
    if (acc && typeof acc === "object" && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function main() {
  log("Checking i18n message files...\n");

  const vi = readMessages("vi");
  const en = readMessages("en");

  const viKeys = extractKeys(vi);
  const enKeys = extractKeys(en);

  const viSet = new Set(viKeys);
  const enSet = new Set(enKeys);

  let hasErrors = false;

  if (viSet.has("Sample")) {
    log('✗ Vietnamese contains forbidden "Sample" namespace', RED);
    hasErrors = true;
  }

  if (enSet.has("Sample")) {
    log('✗ English contains forbidden "Sample" namespace', RED);
    hasErrors = true;
  }

  const missingInEn = viKeys.filter((k) => !enSet.has(k));
  const missingInVi = enKeys.filter((k) => !viSet.has(k));

  if (missingInEn.length > 0) {
    log(`✗ Keys in Vietnamese but missing in English:`, RED);
    missingInEn.forEach((k) => log(`  - ${k}`, RED));
    hasErrors = true;
  }

  if (missingInVi.length > 0) {
    log(`✗ Keys in English but missing in Vietnamese:`, RED);
    missingInVi.forEach((k) => log(`  - ${k}`, RED));
    hasErrors = true;
  }

  for (const key of viKeys) {
    if (!enSet.has(key)) continue;

    const viValue = getValue(vi, key);
    const enValue = getValue(en, key);

    if (typeof viValue === "string") {
      if (viValue.trim() === "") {
        log(`✗ Empty value in Vietnamese: ${key}`, RED);
        hasErrors = true;
      }

      const viVars = extractICUVariables(viValue);
      if (typeof enValue === "string") {
        if (enValue.trim() === "") {
          log(`✗ Empty value in English: ${key}`, RED);
          hasErrors = true;
        }

        const enVars = extractICUVariables(enValue);

        const viVarSet = new Set(viVars);
        const enVarSet = new Set(enVars);

        const missingInEnVars = viVars.filter((v) => !enVarSet.has(v));
        const missingInViVars = enVars.filter((v) => !viVarSet.has(v));

        if (missingInEnVars.length > 0 || missingInViVars.length > 0) {
          log(`✗ ICU variable mismatch in key: ${key}`, RED);
          if (missingInEnVars.length > 0) {
            log(`  Vietnamese has: {${missingInEnVars.join("}, {")}}`, RED);
          }
          if (missingInViVars.length > 0) {
            log(`  English has: {${missingInViVars.join("}, {")}}`, RED);
          }
          hasErrors = true;
        }
      }
    }
  }

  if (hasErrors) {
    log("\n✗ i18n check failed", RED);
    process.exit(1);
  }

  log("✓ All i18n checks passed", GREEN);
  process.exit(0);
}

main();
