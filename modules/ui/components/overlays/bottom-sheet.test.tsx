import { cleanup, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { render } from "@/test-utils/render";

import { BottomSheet } from "./bottom-sheet";

afterEach(cleanup);

test("renders with title", () => {
  render(
    <BottomSheet opened={true} onClose={() => {}} title="Sheet Title">
      <div>Content</div>
    </BottomSheet>,
  );
  expect(screen.getByText("Sheet Title")).toBeInTheDocument();
});

test("renders children when opened", () => {
  render(
    <BottomSheet opened={true} onClose={() => {}} title="Title">
      <div>Test Content</div>
    </BottomSheet>,
  );
  expect(screen.getByText("Test Content")).toBeInTheDocument();
});

test("does not render when closed", () => {
  render(
    <BottomSheet opened={false} onClose={() => {}} title="Title">
      <div>Hidden Content</div>
    </BottomSheet>,
  );
  expect(screen.queryByText("Hidden Content")).not.toBeInTheDocument();
});

test("close button meets touch target size", () => {
  render(
    <BottomSheet opened={true} onClose={() => {}} title="Title">
      <div>Content</div>
    </BottomSheet>,
  );
  const closeButton = screen.getByRole("button", { name: /close/i });
  const style = window.getComputedStyle(closeButton);
  expect(style.minHeight).toBe("44px");
  expect(style.minWidth).toBe("44px");
});
