import { describe, expect, test } from "vitest";

import {
  DEFAULT_NAME_PREFIX,
  DEFAULT_NAME_SUFFIX_LENGTH,
  emailLocalPart,
  generateDefaultDisplayName,
  initialsFromDisplayName,
  resolveDisplayName,
} from "@/modules/auth/lib/display-name";

const playerPattern = new RegExp(
  `^${DEFAULT_NAME_PREFIX} [A-Z0-9]{${DEFAULT_NAME_SUFFIX_LENGTH}}$`,
);

describe("resolveDisplayName", () => {
  test("uses a provided name when it is not the email local-part", () => {
    expect(
      resolveDisplayName({ name: "Minh Anh", email: "minh@example.com" }),
    ).toBe("Minh Anh");
  });

  test("rejects the email local-part as a display name", () => {
    expect(
      resolveDisplayName({
        name: "minh",
        email: "minh@example.com",
        seed: "user_1",
      }),
    ).toMatch(playerPattern);
    expect(
      resolveDisplayName({
        name: "Minh",
        email: "minh@example.com",
        seed: "user_1",
      }),
    ).toMatch(playerPattern);
  });

  test("rejects an email address pasted as the name", () => {
    expect(
      resolveDisplayName({
        name: "minh@example.com",
        email: "other@example.com",
        seed: "user_2",
      }),
    ).toMatch(playerPattern);
  });

  test("falls back to Player + 4 chars without leaking the local-part", () => {
    const name = resolveDisplayName({
      email: "player@example.com",
      seed: "user_player",
    });
    expect(name).toMatch(playerPattern);
    expect(name.toLowerCase()).not.toBe("player");
    expect(emailLocalPart("player@example.com")).toBe("player");
  });

  test("never uses Member as a fallback", () => {
    const name = resolveDisplayName({ email: "x@example.com", seed: "u" });
    expect(name).not.toContain("Member");
    expect(name.startsWith("Player ")).toBe(true);
  });
});

describe("generateDefaultDisplayName", () => {
  test("is stable for a seed and always Player + 4", () => {
    expect(generateDefaultDisplayName("abc")).toBe(
      generateDefaultDisplayName("abc"),
    );
    expect(generateDefaultDisplayName("abc")).toMatch(playerPattern);
  });
});

describe("initialsFromDisplayName", () => {
  test("derives initials only from the safe display name", () => {
    expect(initialsFromDisplayName("Minh Anh")).toBe("MA");
    expect(initialsFromDisplayName("Player AB12")).toBe("PA");
  });
});

describe("emailLocalPart", () => {
  test("extracts the local-part", () => {
    expect(emailLocalPart("A.B@Example.com")).toBe("a.b");
    expect(emailLocalPart(null)).toBeNull();
  });
});
