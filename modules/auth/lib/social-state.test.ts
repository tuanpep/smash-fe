import { describe, expect, test } from "vitest";

import {
  parseSocialFailureState,
  socialProviderForState,
} from "./social-state";

describe("parseSocialFailureState", () => {
  test("accepts the four screen-03 states", () => {
    expect(parseSocialFailureState("google-cancelled")).toBe(
      "google-cancelled",
    );
    expect(parseSocialFailureState("google-error")).toBe("google-error");
    expect(parseSocialFailureState("facebook-cancelled")).toBe(
      "facebook-cancelled",
    );
    expect(parseSocialFailureState("facebook-no-email")).toBe(
      "facebook-no-email",
    );
  });

  test("rejects unknown values", () => {
    expect(parseSocialFailureState("facebook-error")).toBeNull();
    expect(parseSocialFailureState("")).toBeNull();
    expect(parseSocialFailureState(null)).toBeNull();
  });
});

describe("socialProviderForState", () => {
  test("maps state prefixes to providers", () => {
    expect(socialProviderForState("google-cancelled")).toBe("google");
    expect(socialProviderForState("google-error")).toBe("google");
    expect(socialProviderForState("facebook-cancelled")).toBe("facebook");
    expect(socialProviderForState("facebook-no-email")).toBe("facebook");
  });
});
