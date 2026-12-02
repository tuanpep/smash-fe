import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { render } from "@/test-utils/render";

import { HumanCheck } from "./human-check";

afterEach(cleanup);

test("renders status text", () => {
  render(
    <HumanCheck
      state="idle"
      required={false}
      statusText="Please verify"
      retryLabel="Retry"
      signInText="Sign in"
      signInHref="/auth"
    />,
  );
  expect(screen.getByText("Please verify")).toBeInTheDocument();
});

test("displays error with alert role and icon", () => {
  render(
    <HumanCheck
      state="failed"
      required={false}
      statusText="Verify"
      error="Verification failed"
      retryLabel="Retry"
      signInText="Sign in"
      signInHref="/auth"
    />,
  );
  const alert = screen.getByRole("alert");
  expect(alert).toBeInTheDocument();
  expect(screen.getByText("Verification failed")).toBeInTheDocument();
});

test("shows retry button on failed state", () => {
  const handleRetry = vi.fn();
  render(
    <HumanCheck
      state="failed"
      required={false}
      statusText="Verify"
      onRetry={handleRetry}
      retryLabel="Try again"
      signInText="Sign in"
      signInHref="/auth"
    />,
  );
  const retryButton = screen.getByRole("button", { name: "Try again" });
  expect(retryButton).toBeInTheDocument();
  fireEvent.click(retryButton);
  expect(handleRetry).toHaveBeenCalled();
});

test("shows retry button on expired state", () => {
  render(
    <HumanCheck
      state="expired"
      required={false}
      statusText="Verify"
      onRetry={() => {}}
      retryLabel="Retry"
      signInText="Sign in"
      signInHref="/auth"
    />,
  );
  expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
});

test("shows sign in link when required", () => {
  render(
    <HumanCheck
      state="idle"
      required={true}
      statusText="Verify"
      retryLabel="Retry"
      signInText="Or sign in to join"
      signInHref="/auth/signin"
    />,
  );
  const link = screen.getByRole("link", { name: "Or sign in to join" });
  expect(link).toBeInTheDocument();
  expect(link).toHaveAttribute("href", "/auth/signin");
});

test("does not show sign in link when not required", () => {
  render(
    <HumanCheck
      state="idle"
      required={false}
      statusText="Verify"
      retryLabel="Retry"
      signInText="Sign in"
      signInHref="/auth"
    />,
  );
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});
