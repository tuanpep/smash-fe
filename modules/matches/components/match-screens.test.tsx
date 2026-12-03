import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, describe, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { createFakeMatchClient } from "@/modules/matches/lib/client";
import { createFixtureMatches } from "@/modules/matches/lib/fixtures";
import { MatchClientProvider } from "@/modules/matches/match-client-context";
import { createFakePromptsClient } from "@/modules/prompts/client";
import { HostPromptGate } from "@/modules/prompts/components/host-prompt-gate";
import { JoinPromptGate } from "@/modules/prompts/components/join-prompt-gate";
import { PromptsClientProvider } from "@/modules/prompts/prompts-client-context";
import {
  createFakeProfileClient,
  createMeFixture,
} from "@/modules/profile/lib/client";
import { ProfileClientProvider } from "@/modules/profile/profile-client-context";
import { HostReputation } from "@/modules/reputation/components/host-reputation";
import { PostMatchRating } from "@/modules/reputation/components/post-match-rating";
import { ReputationClientProvider } from "@/modules/reputation/reputation-client-context";
import { render } from "@/test-utils/render";

import { MatchDetail, type MatchDetailViewer } from "./match-detail";
import { MatchFeed } from "./match-feed";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
}));

afterEach(() => {
  cleanup();
});

const fixtures = createFixtureMatches();
const promptsClient = createFakePromptsClient({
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

const verifiedViewer: MatchDetailViewer = {
  emailVerified: true,
  isPending: false,
  asPlayer: {
    id: "user_fake_1",
    displayName: "Minh Anh",
    initials: "MA",
    level: "tb",
    isGuest: false,
    isYou: true,
    email: null,
    verified: true,
    outsideRange: false,
  },
};

function renderFeed(
  client = createFakeMatchClient({
    now: Date.parse("2026-06-01T12:00:00Z"),
  }),
  searchParams?: string,
) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <NuqsTestingAdapter searchParams={searchParams} hasMemory>
        <MatchClientProvider client={client}>
          <PromptsClientProvider client={promptsClient}>
            <MatchFeed
              welcomeName="Minh Anh"
              hostGate={<HostPromptGate createLabel={en.Match.feed.create} />}
            />
          </PromptsClientProvider>
        </MatchClientProvider>
      </NuqsTestingAdapter>
    </NextIntlClientProvider>,
  );
}

function renderDetail(matchId: string) {
  const client = createFakeMatchClient();
  const profileClient = createFakeProfileClient({
    me: createMeFixture({
      userId: "user_fake_1",
      email: "member@example.com",
      profile: {
        display_name: "Minh Anh",
        avatar_url: null,
        level: "tb",
        area_code: "hcm-q1",
      },
    }),
  });
  return {
    client,
    ...render(
      <NextIntlClientProvider locale="en" messages={en}>
        <MatchClientProvider client={client}>
          <ProfileClientProvider client={profileClient}>
            <ReputationClientProvider>
              <PromptsClientProvider client={promptsClient}>
                <MatchDetail
                  matchId={matchId}
                  viewer={verifiedViewer}
                  hostReputation={(hostId) => (
                    <HostReputation hostId={hostId} />
                  )}
                  postMatchRating={(match, now) => (
                    <PostMatchRating
                      match={match}
                      now={now}
                      meUserId={verifiedViewer.asPlayer?.id ?? null}
                    />
                  )}
                  renderJoin={(props) => <JoinPromptGate {...props} />}
                />
              </PromptsClientProvider>
            </ReputationClientProvider>
          </ProfileClientProvider>
        </MatchClientProvider>
      </NextIntlClientProvider>,
    ),
  };
}

describe("MatchFeed", () => {
  test("lists matches and the create action", async () => {
    renderFeed();
    expect(
      await screen.findByRole("heading", { name: en.Match.feed.title }),
    ).toBeVisible();
    expect(await screen.findByTestId("match-card-m-q1-tonight")).toBeVisible();
    expect(screen.getByTestId("prompt-host-trigger")).toHaveTextContent(
      en.Match.feed.create,
    );
  });

  test("shows an empty state for an area with no matches", async () => {
    renderFeed(undefined, "?area=hcm-q3");
    expect(
      await screen.findByRole("heading", {
        name: en.Match.feed.emptyFilteredTitle,
      }),
    ).toBeVisible();
  });

  test("keeps filters in a sheet until opened", async () => {
    renderFeed();
    expect(await screen.findByTestId("match-card-m-q1-tonight")).toBeVisible();
    expect(screen.queryByTestId("match-filter-area")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("match-open-filters"));
    expect(
      await screen.findByTestId("match-filters-sheet"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("match-filter-area")).toBeInTheDocument();
  });

  test("shows an error and retries", async () => {
    const client = createFakeMatchClient({
      now: Date.parse("2026-06-01T12:00:00Z"),
      failList: true,
    });
    renderFeed(client);
    expect(
      await screen.findByRole("heading", { name: en.Match.feed.errorTitle }),
    ).toBeVisible();
    client.failList = false;
    fireEvent.click(screen.getByRole("button", { name: en.Common.retry }));
    expect(await screen.findByTestId("match-card-m-q1-tonight")).toBeVisible();
  });
});

describe("MatchDetail", () => {
  test("shows the venue, a guest email, and follow", async () => {
    renderDetail("m-q1-tonight");
    expect(
      await screen.findByRole("heading", { name: "Nhà thi đấu Quận 1" }),
    ).toBeVisible();
    expect(screen.getByText(/lan@example.com/)).toBeVisible();
    const follow = screen.getByTestId("match-follow");
    await waitFor(() => {
      expect(follow).toBeEnabled();
    });
    fireEvent.click(follow);
    await waitFor(() => {
      expect(follow).toHaveTextContent(en.Match.detail.following);
    });
  });

  test("hides guest emails after the visibility window", async () => {
    renderDetail("m-q1-past");
    expect(await screen.findByText(en.Match.roster.emailMasked)).toBeVisible();
    expect(screen.queryByText(/old@example.com/)).not.toBeInTheDocument();
  });

  test("offers a post-match host rating on a recent completed match", async () => {
    renderDetail("m-q1-recent");
    expect(await screen.findByTestId("post-match-rating")).toBeVisible();
    expect(await screen.findByTestId("host-reputation")).toBeVisible();
    expect(screen.getByTestId("reputation-chips")).toBeVisible();
  });

  test("explains a missing match", async () => {
    renderDetail("missing");
    expect(
      await screen.findByRole("heading", { name: en.Match.detail.errorTitle }),
    ).toBeVisible();
  });
});
