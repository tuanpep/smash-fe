import { cleanup, fireEvent, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ComponentProps } from "react";
import { afterEach, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { RatingSheet } from "./rating-sheet";

afterEach(cleanup);

function renderSheet(props: Partial<ComponentProps<typeof RatingSheet>> = {}) {
  const onClose = props.onClose ?? vi.fn();
  const onSubmit = props.onSubmit ?? vi.fn();
  const onSkip = props.onSkip ?? vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <RatingSheet
        opened
        onClose={onClose}
        hostName="An Nguyen"
        venue="Court 1"
        onSubmit={onSubmit}
        onSkip={onSkip}
        {...props}
      />
    </NextIntlClientProvider>,
  );
  return { onClose, onSubmit, onSkip };
}

test("submits selected tags", () => {
  const { onSubmit } = renderSheet();
  fireEvent.click(screen.getByTestId("rating-tag-on-time"));
  fireEvent.click(screen.getByTestId("rating-tag-fair"));
  fireEvent.click(screen.getByTestId("rating-submit"));
  expect(onSubmit).toHaveBeenCalledWith({
    onTime: true,
    courtAsPosted: false,
    fair: true,
  });
});

test("skip is always available", () => {
  const { onSkip } = renderSheet();
  fireEvent.click(screen.getByTestId("rating-skip"));
  expect(onSkip).toHaveBeenCalled();
});
