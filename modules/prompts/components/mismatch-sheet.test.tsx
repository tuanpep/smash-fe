import { cleanup, fireEvent, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { MismatchSheet } from "./mismatch-sheet";

afterEach(cleanup);

function renderSheet() {
  const onClose = vi.fn();
  const onJoinAnyway = vi.fn();
  const onChangeLevel = vi.fn();
  const onBrowseOtherMatches = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <MismatchSheet
        opened
        onClose={onClose}
        mine="tb"
        range={["k", "pro"]}
        onJoinAnyway={onJoinAnyway}
        onChangeLevel={onChangeLevel}
        onBrowseOtherMatches={onBrowseOtherMatches}
      />
    </NextIntlClientProvider>,
  );
  return { onClose, onJoinAnyway, onChangeLevel, onBrowseOtherMatches };
}

test("mismatch sheet exposes Join anyway, Change my level, Browse other matches", () => {
  const handlers = renderSheet();
  fireEvent.click(screen.getByTestId("prompt-mismatch-join-anyway"));
  fireEvent.click(screen.getByTestId("prompt-mismatch-change-level"));
  fireEvent.click(screen.getByTestId("prompt-mismatch-browse"));
  expect(handlers.onJoinAnyway).toHaveBeenCalled();
  expect(handlers.onChangeLevel).toHaveBeenCalled();
  expect(handlers.onBrowseOtherMatches).toHaveBeenCalled();
});

test("X close control dismisses the mismatch sheet", () => {
  const { onClose } = renderSheet();
  fireEvent.click(screen.getByRole("button", { name: en.Common.close }));
  expect(onClose).toHaveBeenCalled();
});

test("renders join error inside the sheet as an alert", () => {
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <MismatchSheet
        opened
        onClose={() => {}}
        mine="tb"
        range={["k", "pro"]}
        error={en.Prompt.errors.network_error}
        onJoinAnyway={() => {}}
        onChangeLevel={() => {}}
        onBrowseOtherMatches={() => {}}
      />
    </NextIntlClientProvider>,
  );
  const message = screen.getByTestId("prompt-mismatch-sheet-error");
  expect(message).toHaveTextContent(en.Prompt.errors.network_error);
  expect(message).toHaveAttribute("role", "alert");
});
