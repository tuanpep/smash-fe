import { describe, expect, test } from "vitest";

import {
  emailLocalPart,
  initialsFromDisplayName,
  resolveDisplayName,
} from "@/modules/auth/lib/display-name";

describe("resolveDisplayName", () => {
  test("uses a provided name when it is not the email local-part", () => {
    expect(
      resolveDisplayName({ name: "Minh Anh", email: "minh@example.com" }),
    ).toBe("Minh Anh");
  });

  test("rejects the email local-part as a display name", () => {
    expect(
      resolveDisplayName({ name: "minh", email: "minh@example.com" }),
    ).toBe("Member");
    expect(
      resolveDisplayName({ name: "Minh", email: "minh@example.com" }),
    ).toBe("Member");
  });

  test("rejects an email address pasted as the name", () => {
    expect(
      resolveDisplayName({
        name: "minh@example.com",
        email: "other@example.com",
      }),
    ).toBe("Member");
  });

  test("falls back without leaking the local-part when name is missing", () => {
    expect(resolveDisplayName({ email: "member@example.com" })).toBe("User");
    expect(resolveDisplayName({ email: "player@example.com" })).toBe("Member");
  });
});

describe("initialsFromDisplayName", () => {
  test("derives initials only from the safe display name", () => {
    expect(initialsFromDisplayName("Minh Anh")).toBe("MA");
    expect(initialsFromDisplayName("Member")).toBe("M");
  });
});

describe("emailLocalPart", () => {
  test("extracts the local-part", () => {
    expect(emailLocalPart("A.B@Example.com")).toBe("a.b");
    expect(emailLocalPart(null)).toBeNull();
  });
});
