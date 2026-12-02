import { cleanup, fireEvent, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { HostSheet } from "./host-sheet";

afterEach(cleanup);

test("host sheet Continue and Not now fire handlers", () => {
  const onContinue = vi.fn();
  const onNotNow = vi.fn();
  const onClose = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <HostSheet
        opened
        onClose={onClose}
        onContinue={onContinue}
        onNotNow={onNotNow}
      />
    </NextIntlClientProvider>,
  );

  fireEvent.click(screen.getByTestId("prompt-host-continue"));
  fireEvent.click(screen.getByTestId("prompt-host-not-now"));
  expect(onContinue).toHaveBeenCalled();
  expect(onNotNow).toHaveBeenCalled();
});

test("X close control dismisses the host sheet", () => {
  const onClose = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <HostSheet
        opened
        onClose={onClose}
        onContinue={() => {}}
        onNotNow={() => {}}
      />
    </NextIntlClientProvider>,
  );

  fireEvent.click(screen.getByRole("button", { name: en.Common.close }));
  expect(onClose).toHaveBeenCalled();
});
