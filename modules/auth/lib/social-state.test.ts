import { describe, expect, test } from "vitest";

import {
  parseSocialFailureState,
  socialFailureTitleKey,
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

describe("socialFailureTitleKey", () => {
  test("maps each 03 state to its Auth.social title key", () => {
    expect(socialFailureTitleKey("google-cancelled")).toBe("googleCancelled");
    expect(socialFailureTitleKey("google-error")).toBe("googleError");
    expect(socialFailureTitleKey("facebook-cancelled")).toBe(
      "facebookCancelled",
    );
    expect(socialFailureTitleKey("facebook-no-email")).toBe("addEmailTitle");
  });
});
