import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { render } from "@/test-utils/render";

import { ProfileCompletenessCard } from "./profile-completeness-card";

afterEach(cleanup);

test("renders with title and progress", () => {
  render(
    <ProfileCompletenessCard
      value={65}
      title="Complete profile"
      ariaLabel="Progress"
      dismissAriaLabel="Close"
    />,
  );
  expect(screen.getByText("Complete profile")).toBeInTheDocument();
  const progressbar = screen.getByRole("progressbar", { name: "Progress" });
  expect(progressbar).toHaveAttribute("aria-valuenow", "65");
});

test("renders optional description", () => {
  render(
    <ProfileCompletenessCard
      value={50}
      title="Profile"
      description="Add more info"
      ariaLabel="Progress"
      dismissAriaLabel="Close"
    />,
  );
  expect(screen.getByText("Add more info")).toBeInTheDocument();
});

test("shows dismiss button when onDismiss provided", () => {
  const handleDismiss = vi.fn();
  render(
    <ProfileCompletenessCard
      value={80}
      title="Profile"
      ariaLabel="Progress"
      onDismiss={handleDismiss}
      dismissAriaLabel="Dismiss card"
    />,
  );
  const button = screen.getByRole("button", { name: "Dismiss card" });
  expect(button).toBeInTheDocument();
  fireEvent.click(button);
  expect(handleDismiss).toHaveBeenCalled();
});

test("dismiss button meets touch target size", () => {
  render(
    <ProfileCompletenessCard
      value={50}
      title="Profile"
      ariaLabel="Progress"
      onDismiss={() => {}}
      dismissAriaLabel="Close"
    />,
  );
  const button = screen.getByRole("button");
  const style = button.getAttribute("style");
  expect(style).toContain("min-height: var(--smash-touch-target)");
  expect(style).toContain("min-width: var(--smash-touch-target)");
});

test("progressbar has correct accessibility attributes on the role node", () => {
  render(
    <ProfileCompletenessCard
      value={30}
      title="Profile"
      ariaLabel="Profile completion status"
      dismissAriaLabel="Close"
    />,
  );
  const progressbar = screen.getByRole("progressbar", {
    name: "Profile completion status",
  });
  expect(progressbar).toHaveAttribute(
    "aria-label",
    "Profile completion status",
  );
  expect(progressbar).toHaveAttribute("aria-valuemin", "0");
  expect(progressbar).toHaveAttribute("aria-valuemax", "100");
  expect(progressbar).toHaveAttribute("aria-valuenow", "30");
  // Accessible name must live on the same node as role=progressbar
  // (Mantine Section), not a wrapper without the role.
  expect(progressbar.getAttribute("role")).toBe("progressbar");
});
