#!/usr/bin/env bun
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { validateMessages, type Messages } from "../lib/i18n/validate";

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

function main() {
  log("Checking i18n message files...\n");

  const vi = readMessages("vi");
  const en = readMessages("en");

  const errors = validateMessages(vi, en);

  if (errors.length > 0) {
    for (const error of errors) {
      log(`✗ ${error.message}`, RED);
      if (error.details) {
        log(`  Details: ${JSON.stringify(error.details)}`, RED);
      }
    }
    log(`\n✗ i18n check failed with ${errors.length} error(s)`, RED);
    process.exit(1);
  }

  log("✓ All i18n checks passed", GREEN);
  process.exit(0);
}

main();
