import { describe, expect, test } from "vitest";

import { normalizeEmail, validateEmail } from "./email";

describe("validateEmail", () => {
  test("required when empty or whitespace", () => {
    expect(validateEmail("")).toBe("required");
    expect(validateEmail("   ")).toBe("required");
  });

  test("invalid when not an email", () => {
    expect(validateEmail("not-an-email")).toBe("invalid");
    expect(validateEmail("a@")).toBe("invalid");
  });

  test("ok for valid addresses", () => {
    expect(validateEmail("name@email.com")).toBe("ok");
    expect(validateEmail("  Name@Email.com ")).toBe("ok");
  });
});

describe("normalizeEmail", () => {
  test("trims and lowercases", () => {
    expect(normalizeEmail("  Foo@Bar.COM ")).toBe("foo@bar.com");
  });
});
