import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { createFakePromptsClient } from "../client";
import { PromptsClientProvider } from "../prompts-client-context";

import { HostPromptGate } from "./host-prompt-gate";

afterEach(cleanup);

function renderHost(client = createFakePromptsClient()) {
  const onContinue = vi.fn();
  const onReturnToFeed = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <PromptsClientProvider client={client}>
        <HostPromptGate
          createLabel="Create match"
          onContinue={onContinue}
          onReturnToFeed={onReturnToFeed}
        />
      </PromptsClientProvider>
    </NextIntlClientProvider>,
  );
  return { client, onContinue, onReturnToFeed };
}

test("requestCreate rejection shows host error without unhandled rejection", async () => {
  const client = createFakePromptsClient();
  client.getRequirements = async () => {
    throw new Error("requirements failed");
  };

  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason);
  };
  process.on("unhandledRejection", onUnhandled);

  try {
    renderHost(client);
    fireEvent.click(screen.getByTestId("prompt-host-trigger"));
    await waitFor(() => {
      expect(
        screen.getByTestId("prompt-host-trigger-status"),
      ).toHaveTextContent(en.Prompt.host.error);
    });
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });
    expect(unhandled).toHaveLength(0);
    expect(screen.queryByTestId("prompt-host-sheet")).toBeNull();
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});

test("Not now rejection keeps the sheet open and shows in-sheet error", async () => {
  const client = createFakePromptsClient();
  renderHost(client);

  fireEvent.click(screen.getByTestId("prompt-host-trigger"));
  expect(await screen.findByTestId("prompt-host-sheet")).toBeTruthy();

  client.dismissPrompt = async () => {
    throw new Error("dismiss failed");
  };

  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason);
  };
  process.on("unhandledRejection", onUnhandled);

  try {
    fireEvent.click(screen.getByTestId("prompt-host-not-now"));
    await waitFor(() => {
      expect(screen.getByText(en.Prompt.host.error)).toBeTruthy();
    });
    expect(screen.getByTestId("prompt-host-sheet")).toBeTruthy();
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });
    expect(unhandled).toHaveLength(0);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});

test("dismissSheet rejection keeps the sheet open and shows in-sheet error", async () => {
  const client = createFakePromptsClient();
  renderHost(client);

  fireEvent.click(screen.getByTestId("prompt-host-trigger"));
  expect(await screen.findByTestId("prompt-host-sheet")).toBeTruthy();

  client.dismissPrompt = async () => {
    throw new Error("dismiss failed");
  };

  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason);
  };
  process.on("unhandledRejection", onUnhandled);

  try {
    fireEvent.click(screen.getByRole("button", { name: en.Common.close }));
    await waitFor(() => {
      expect(screen.getByText(en.Prompt.host.error)).toBeTruthy();
    });
    expect(screen.getByTestId("prompt-host-sheet")).toBeTruthy();
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });
    expect(unhandled).toHaveLength(0);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});
