import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import viMessages from "@/messages/vi.json";
import { render } from "@/test-utils/render";

import {
  createFakePromptsClient,
  type FakePromptsClient,
  type JoinErrorCode,
} from "../client";
import { PromptsClientProvider } from "../prompts-client-context";

import { JoinPromptGate } from "./join-prompt-gate";

afterEach(cleanup);

function renderGate(
  client: FakePromptsClient = createFakePromptsClient({
    profile: { level: null },
    matches: [{ id: "m1", levelMin: "k", levelMax: "pro" }],
  }),
  locale: "en" | "vi" = "en",
) {
  const messages = locale === "en" ? en : viMessages;
  const onJoined = vi.fn();
  const onNavigateFeed = vi.fn();
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <PromptsClientProvider client={client}>
        <JoinPromptGate
          matchId="m1"
          joinLabel="Join"
          triggerTestId="prompt-join-trigger"
          onJoined={onJoined}
          onNavigateFeed={onNavigateFeed}
        />
      </PromptsClientProvider>
    </NextIntlClientProvider>,
  );
  return { client, onJoined, onNavigateFeed };
}

test("join gate opens level sheet then Save and join completes", async () => {
  const { client, onJoined } = renderGate();
  fireEvent.click(screen.getByTestId("prompt-join-trigger"));
  expect(await screen.findByTestId("prompt-level-sheet")).toBeTruthy();

  fireEvent.click(
    within(screen.getByTestId("prompt-level-sheet")).getByRole("radio", {
      name: "K",
    }),
  );
  fireEvent.click(screen.getByTestId("prompt-level-save-join"));

  await waitFor(() => {
    expect(onJoined).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "joined",
        matchId: "m1",
        levelFlag: "none",
      }),
    );
  });
  expect((await client.getProfile()).level).toBe("k");
  expect(screen.getByTestId("prompt-join-trigger-status")).toHaveTextContent(
    en.Prompt.status.joined,
  );
  await waitFor(() => {
    expect(screen.queryByTestId("prompt-level-sheet")).toBeNull();
  });
  await waitFor(() => {
    expect(screen.getByTestId("prompt-join-trigger")).toHaveFocus();
  });
});

test("Skip and join returns focus to the join trigger", async () => {
  renderGate();
  fireEvent.click(screen.getByTestId("prompt-join-trigger"));
  expect(await screen.findByTestId("prompt-level-sheet")).toBeTruthy();
  fireEvent.click(screen.getByTestId("prompt-level-skip-join"));

  await waitFor(() => {
    expect(screen.getByTestId("prompt-join-trigger-status")).toHaveTextContent(
      `${en.Prompt.status.joinedWithFlag.replace("{flag}", en.Prompt.levelFlag.not_set)}`,
    );
  });
  await waitFor(() => {
    expect(screen.queryByTestId("prompt-level-sheet")).toBeNull();
  });
  await waitFor(() => {
    expect(screen.getByTestId("prompt-join-trigger")).toHaveFocus();
  });
});

test("closing the sheet with X returns focus to the join trigger", async () => {
  renderGate();
  const trigger = screen.getByTestId("prompt-join-trigger");
  fireEvent.click(trigger);
  expect(await screen.findByTestId("prompt-level-sheet")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: en.Common.close }));
  await waitFor(() => {
    expect(screen.queryByTestId("prompt-level-sheet")).toBeNull();
  });
  expect(trigger).toHaveFocus();
});

test("open-level match joins without a sheet", async () => {
  const client = createFakePromptsClient({
    profile: { level: null },
    matches: [{ id: "open", levelMin: null, levelMax: null }],
  });
  const onJoined = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <PromptsClientProvider client={client}>
        <JoinPromptGate matchId="open" joinLabel="Join" onJoined={onJoined} />
      </PromptsClientProvider>
    </NextIntlClientProvider>,
  );

  fireEvent.click(screen.getByTestId("prompt-join-trigger"));
  await waitFor(() => {
    expect(onJoined).toHaveBeenCalledWith(
      expect.objectContaining({ levelFlag: "none" }),
    );
  });
  expect(screen.queryByTestId("prompt-level-sheet")).toBeNull();
});

test.each([
  ["match_full", en.Prompt.errors.match_full],
  ["already_joined", en.Prompt.errors.already_joined],
  ["network_error", en.Prompt.errors.network_error],
] as const)(
  "join failure %s is announced in the live region",
  async (errorCode, message) => {
    const client = createFakePromptsClient({
      profile: { level: "k" },
      matches: [{ id: "m1", levelMin: null, levelMax: null }],
      joinError: errorCode,
    });
    renderGate(client);

    fireEvent.click(screen.getByTestId("prompt-join-trigger"));

    await waitFor(() => {
      expect(
        screen.getByTestId("prompt-join-trigger-status"),
      ).toHaveTextContent(message);
    });
    expect(client.joins).toHaveLength(0);
    expect(screen.queryByTestId("prompt-level-sheet")).toBeNull();
  },
);

test("Join anyway network error shows inside the mismatch sheet", async () => {
  const client = createFakePromptsClient({
    profile: { level: "k" },
    matches: [{ id: "m1", levelMin: "y", levelMax: "newbie" }],
  });
  renderGate(client);

  fireEvent.click(screen.getByTestId("prompt-join-trigger"));
  expect(await screen.findByTestId("prompt-mismatch-sheet")).toBeTruthy();

  client.setJoinError("network_error");
  fireEvent.click(screen.getByTestId("prompt-mismatch-join-anyway"));

  await waitFor(() => {
    expect(screen.getByTestId("prompt-mismatch-sheet-error")).toHaveTextContent(
      en.Prompt.errors.network_error,
    );
  });
  expect(screen.getByTestId("prompt-mismatch-sheet-error")).toHaveAttribute(
    "role",
    "alert",
  );
  expect(screen.getByTestId("prompt-mismatch-sheet")).toBeTruthy();
  expect(client.joins).toHaveLength(0);
});

test("Skip and join network error shows inside the level sheet", async () => {
  const client = createFakePromptsClient({
    profile: { level: null },
    matches: [{ id: "m1", levelMin: "k", levelMax: "pro" }],
  });
  renderGate(client);

  fireEvent.click(screen.getByTestId("prompt-join-trigger"));
  expect(await screen.findByTestId("prompt-level-sheet")).toBeTruthy();

  client.setJoinError("already_joined");
  fireEvent.click(screen.getByTestId("prompt-level-skip-join"));

  await waitFor(() => {
    expect(screen.getByTestId("prompt-level-sheet-error")).toHaveTextContent(
      en.Prompt.errors.already_joined,
    );
  });
  expect(screen.getByTestId("prompt-level-sheet")).toBeTruthy();
  expect(client.joins).toHaveLength(0);
});

test("double tap on Join only joins once", async () => {
  const client = createFakePromptsClient({
    profile: { level: "k" },
    matches: [{ id: "m1", levelMin: null, levelMax: null }],
    joinDelayMs: 80,
  });
  renderGate(client);

  const trigger = screen.getByTestId("prompt-join-trigger");
  fireEvent.click(trigger);
  fireEvent.click(trigger);

  await waitFor(() => {
    expect(screen.getByTestId("prompt-join-trigger-status")).toHaveTextContent(
      en.Prompt.status.joined,
    );
  });
  expect(client.joins).toHaveLength(1);
});

test("vi live region maps levelFlag to a label, not the raw enum", async () => {
  const client = createFakePromptsClient({
    profile: { level: null },
    matches: [{ id: "m1", levelMin: "k", levelMax: "pro" }],
  });
  renderGate(client, "vi");

  fireEvent.click(screen.getByTestId("prompt-join-trigger"));
  expect(await screen.findByTestId("prompt-level-sheet")).toBeTruthy();
  fireEvent.click(screen.getByTestId("prompt-level-skip-join"));

  const expected = viMessages.Prompt.status.joinedWithFlag.replace(
    "{flag}",
    viMessages.Prompt.levelFlag.not_set,
  );
  await waitFor(() => {
    expect(screen.getByTestId("prompt-join-trigger-status")).toHaveTextContent(
      expected,
    );
  });
  expect(
    screen.getByTestId("prompt-join-trigger-status").textContent,
  ).not.toContain("not_set");
});

test("thrown join rejection surfaces as network_error without unhandled rejection", async () => {
  const client = createFakePromptsClient({
    profile: { level: "k" },
    matches: [{ id: "m1", levelMin: null, levelMax: null }],
  });
  client.joinMatch = async () => {
    throw new Error("boom");
  };

  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason);
  };
  process.on("unhandledRejection", onUnhandled);

  try {
    renderGate(client);
    fireEvent.click(screen.getByTestId("prompt-join-trigger"));
    await waitFor(() => {
      expect(
        screen.getByTestId("prompt-join-trigger-status"),
      ).toHaveTextContent(en.Prompt.errors.network_error);
    });
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });
    expect(unhandled).toHaveLength(0);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});

test.each([
  "match_full",
  "already_joined",
  "network_error",
] as const satisfies readonly JoinErrorCode[])(
  "mismatch join failure %s keeps the sheet open",
  async (errorCode) => {
    const client = createFakePromptsClient({
      profile: { level: "k" },
      matches: [{ id: "m1", levelMin: "y", levelMax: "newbie" }],
      joinError: errorCode,
    });
    // Open mismatch first without join error, then fail on Join anyway.
    client.setJoinError(null);
    renderGate(client);
    fireEvent.click(screen.getByTestId("prompt-join-trigger"));
    expect(await screen.findByTestId("prompt-mismatch-sheet")).toBeTruthy();
    client.setJoinError(errorCode);
    fireEvent.click(screen.getByTestId("prompt-mismatch-join-anyway"));

    await waitFor(() => {
      expect(
        screen.getByTestId("prompt-mismatch-sheet-error"),
      ).toHaveTextContent(en.Prompt.errors[errorCode]);
    });
    expect(screen.getByTestId("prompt-mismatch-sheet")).toBeTruthy();
  },
);
