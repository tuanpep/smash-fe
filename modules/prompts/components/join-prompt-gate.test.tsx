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
import { render } from "@/test-utils/render";

import { createFakePromptsClient } from "../client";
import { PromptsClientProvider } from "../prompts-client-context";

import { JoinPromptGate } from "./join-prompt-gate";

afterEach(cleanup);

function renderGate(
  client = createFakePromptsClient({
    profile: { level: null },
    matches: [{ id: "m1", levelMin: "k", levelMax: "pro" }],
  }),
) {
  const onJoined = vi.fn();
  const onNavigateFeed = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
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
