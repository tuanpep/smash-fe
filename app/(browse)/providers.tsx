"use client";

import type { ReactNode } from "react";

import { createFixtureMatches } from "@/modules/matches/lib/fixtures";
import { MatchClientProvider } from "@/modules/matches/match-client-context";
import { PeopleClientProvider } from "@/modules/people/people-client-context";
import { createFakePromptsClient } from "@/modules/prompts/client";
import { PromptsClientProvider } from "@/modules/prompts/prompts-client-context";
import { ProfileClientProvider } from "@/modules/profile/profile-client-context";
import { ReputationClientProvider } from "@/modules/reputation/reputation-client-context";
import { AppFrame } from "@/modules/ui/components/navigation/app-frame";

const fixtures = createFixtureMatches();

/** Shared with the feed and match detail so join prompts see the same matches. */
const browsePromptsClient = createFakePromptsClient({
  profile: {
    userId: "user_fake_1",
    level: "tb",
    displayName: "Minh Anh",
    areaCode: "hcm-q1",
    intent: "player",
  },
  matches: fixtures.map((match) => ({
    id: match.id,
    levelMin: match.levelMin,
    levelMax: match.levelMax,
  })),
});

export function BrowseProviders({ children }: { children: ReactNode }) {
  return (
    <ProfileClientProvider>
      <MatchClientProvider>
        <PeopleClientProvider>
          <ReputationClientProvider>
            <PromptsClientProvider client={browsePromptsClient}>
              <AppFrame>{children}</AppFrame>
            </PromptsClientProvider>
          </ReputationClientProvider>
        </PeopleClientProvider>
      </MatchClientProvider>
    </ProfileClientProvider>
  );
}
