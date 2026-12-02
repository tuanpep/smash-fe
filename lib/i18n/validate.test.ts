import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { validateMessages, type Messages } from "./validate";

function readMessages(lang: string): Messages {
  const path = join(process.cwd(), "messages", `${lang}.json`);
  return JSON.parse(readFileSync(path, "utf-8"));
}

describe("validateMessages", () => {
  it("passes on the real message files", () => {
    const errors = validateMessages(readMessages("vi"), readMessages("en"));
    expect(errors).toEqual([]);
  });

  it("fails when Sample namespace is present in both files", () => {
    const vi = {
      ...readMessages("vi"),
      Sample: { x: "mẫu" },
    };
    const en = {
      ...readMessages("en"),
      Sample: { x: "sample" },
    };
    const errors = validateMessages(vi, en);
    expect(errors.some((e) => e.type === "forbidden_namespace")).toBe(true);
  });

  it("fails when a key is missing from English", () => {
    const vi = { App: { language: "Ngôn ngữ", extra: "Thêm" } };
    const en = { App: { language: "Language" } };
    const errors = validateMessages(vi, en);
    expect(
      errors.some((e) => e.type === "key_mismatch" && e.key === "App.extra"),
    ).toBe(true);
  });

  it("fails when a key is missing from Vietnamese", () => {
    const vi = { App: { language: "Ngôn ngữ" } };
    const en = { App: { language: "Language", extra: "Extra" } };
    const errors = validateMessages(vi, en);
    expect(
      errors.some((e) => e.type === "key_mismatch" && e.key === "App.extra"),
    ).toBe(true);
  });

  it("fails when ICU variable names differ", () => {
    const vi = { App: { greeting: "Xin chào {name}" } };
    const en = { App: { greeting: "Hello {username}" } };
    const errors = validateMessages(vi, en);
    expect(errors.some((e) => e.type === "icu_variable_mismatch")).toBe(true);
  });

  it("fails on empty values", () => {
    const vi = { App: { language: "" } };
    const en = { App: { language: "Language" } };
    const errors = validateMessages(vi, en);
    expect(errors.some((e) => e.type === "empty_value")).toBe(true);
  });

  it("fails when Sample namespace is present", () => {
    const vi = { Sample: { x: "mẫu" }, App: { language: "Ngôn ngữ" } };
    const en = { App: { language: "Language" } };
    const errors = validateMessages(vi, en);
    expect(errors.some((e) => e.type === "forbidden_namespace")).toBe(true);
  });

  it("fails on invalid ICU (unbalanced braces)", () => {
    const vi = { App: { greeting: "Xin chào {name" } };
    const en = { App: { greeting: "Hello {name}" } };
    const errors = validateMessages(vi, en);
    expect(errors.some((e) => e.type === "icu_parse_error")).toBe(true);
  });

  it("fails when a plural is missing the other branch", () => {
    const vi = {
      App: { items: "{count, plural, one {# mục}}" },
    };
    const en = {
      App: { items: "{count, plural, one {# item} other {# items}}" },
    };
    const errors = validateMessages(vi, en);
    expect(
      errors.some(
        (e) =>
          e.type === "icu_parse_error" &&
          (e.message.includes("MISSING_OTHER_CLAUSE") ||
            e.message.includes('missing required "other" branch')),
      ),
    ).toBe(true);
  });

  it("fails when plural structure differs", () => {
    const vi = {
      App: { items: "{count, plural, one {# mục} other {# mục}}" },
    };
    const en = {
      App: {
        items: "{count, plural, one {# item} two {# items} other {# items}}",
      },
    };
    const errors = validateMessages(vi, en);
    expect(errors.some((e) => e.type === "icu_structure_mismatch")).toBe(true);
  });
});
