import { cleanup, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test } from "vitest";

import {
  initialsFromDisplayName,
  resolveDisplayName,
} from "@/lib/display-name";
import en from "@/messages/en.json";
import { MatchCardHost } from "@/modules/matches/components/match-card-host";
import { RosterRow } from "@/modules/matches/components/roster-row";
import { ProfileScreen } from "@/modules/profile/components/profile-screen";
import {
  createFakeProfileClient,
  createMeFixture,
} from "@/modules/profile/lib/client";
import { ProfileClientProvider } from "@/modules/profile/profile-client-context";
import { render } from "@/test-utils/render";

const LEAK_EMAIL = "zq7wkx.mnop@example.com";
const LEAK_FRAGMENTS = ["zq7wkx", "mnop"] as const;

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function assertNoLocalPartLeak(root: HTMLElement) {
  const html = root.outerHTML.toLowerCase();
  for (const fragment of LEAK_FRAGMENTS) {
    expect(html).not.toContain(fragment);
  }
}

describe("privacy: no email local-part in identity surfaces", () => {
  test("email-only user avatar shows Player initials; profile/card/roster/match never leak local-part", async () => {
    const userId = "user_privacy_1";
    const displayName = resolveDisplayName({
      email: LEAK_EMAIL,
      seed: userId,
    });
    const initials = initialsFromDisplayName(displayName);

    expect(displayName.startsWith("Player ")).toBe(true);
    expect(initials.startsWith("P")).toBe(true);
    expect(displayName.toLowerCase()).not.toContain("zq7wkx");
    expect(displayName.toLowerCase()).not.toContain("mnop");

    const client = createFakeProfileClient({
      me: createMeFixture({
        userId,
        email: LEAK_EMAIL,
        profile: {
          display_name: null,
          avatar_url: null,
          level: null,
          area_code: null,
        },
      }),
    });

    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <ProfileClientProvider client={client}>
          <ProfileScreen />
          <MatchCardHost
            displayName={displayName}
            initials={initials}
            hostedByLabel={en.Match.card.hostedBy.replace(
              "{name}",
              displayName,
            )}
          />
          <RosterRow displayName={displayName} initials={initials} />
        </ProfileClientProvider>
      </NextIntlClientProvider>,
    );

    const avatar = await screen.findByTestId("profile-avatar");
    expect(avatar).toHaveAttribute("data-initials", initials);
    expect(avatar.textContent).toContain(initials.charAt(0));
    // "initial of Player" — first letter from the Player fallback name
    expect(initials.charAt(0)).toBe("P");

    expect(screen.getByTestId("profile-display-name").textContent).toBe(
      displayName,
    );
    expect(screen.getByTestId("profile-completeness-card")).toBeTruthy();

    assertNoLocalPartLeak(container as HTMLElement);
    assertNoLocalPartLeak(screen.getByTestId("profile-page"));
    assertNoLocalPartLeak(screen.getByTestId("profile-completeness-card"));
    assertNoLocalPartLeak(screen.getByTestId("match-card-host"));
    assertNoLocalPartLeak(screen.getByTestId("roster-row"));
  });
});
