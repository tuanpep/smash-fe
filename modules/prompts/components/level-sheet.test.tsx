import { cleanup, fireEvent, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ComponentProps } from "react";
import { afterEach, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { LevelSheet } from "./level-sheet";

afterEach(cleanup);

function renderSheet(props: Partial<ComponentProps<typeof LevelSheet>> = {}) {
  const onClose = props.onClose ?? vi.fn();
  const onSaveAndJoin = props.onSaveAndJoin ?? vi.fn();
  const onSkipAndJoin = props.onSkipAndJoin ?? vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <LevelSheet
        opened
        onClose={onClose}
        onSaveAndJoin={onSaveAndJoin}
        onSkipAndJoin={onSkipAndJoin}
        {...props}
      />
    </NextIntlClientProvider>,
  );
  return { onClose, onSaveAndJoin, onSkipAndJoin };
}

test("Save and join requires a selected level", () => {
  const { onSaveAndJoin } = renderSheet();
  fireEvent.click(screen.getByTestId("prompt-level-save-join"));
  expect(onSaveAndJoin).not.toHaveBeenCalled();
});

test("Save and join submits the selected level", () => {
  const { onSaveAndJoin } = renderSheet();
  fireEvent.click(screen.getByText(en.Level.label.k));
  fireEvent.click(screen.getByTestId("prompt-level-save-join"));
  expect(onSaveAndJoin).toHaveBeenCalledWith("k");
});

test("Skip and join is always available", () => {
  const { onSkipAndJoin } = renderSheet();
  fireEvent.click(screen.getByTestId("prompt-level-skip-join"));
  expect(onSkipAndJoin).toHaveBeenCalled();
});

test("close control calls onClose", () => {
  const { onClose } = renderSheet();
  fireEvent.click(screen.getByRole("button", { name: en.Common.close }));
  expect(onClose).toHaveBeenCalled();
});

test("renders join error inside the sheet with status role", () => {
  renderSheet({ error: en.Prompt.errors.match_full });
  const message = screen.getByTestId("prompt-level-sheet-error");
  expect(message).toHaveTextContent(en.Prompt.errors.match_full);
  expect(message).toHaveAttribute("role", "status");
});
