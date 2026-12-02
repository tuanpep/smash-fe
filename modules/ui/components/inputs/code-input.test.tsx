import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { render } from "@/test-utils/render";

import { CodeInput } from "./code-input";

afterEach(cleanup);

test("renders with correct aria-label", () => {
  render(
    <CodeInput
      value=""
      onChange={() => {}}
      ariaLabel="Verification code"
      resendLabel="Resend"
      resendingLabel="Sent"
    />,
  );
  const input = screen.getByLabelText("Verification code");
  expect(input).toBeInTheDocument();
});

test("calls onChange when value changes", () => {
  const handleChange = vi.fn();
  const { container } = render(
    <CodeInput
      value=""
      onChange={handleChange}
      ariaLabel="Code"
      resendLabel="Resend"
      resendingLabel="Sent"
    />,
  );
  const input = container.querySelector("input");
  if (input) {
    fireEvent.input(input, { target: { value: "1" } });
    expect(handleChange).toHaveBeenCalled();
  }
});

test("displays error message with alert role", () => {
  render(
    <CodeInput
      value=""
      onChange={() => {}}
      error="Invalid code"
      ariaLabel="Code"
      resendLabel="Resend"
      resendingLabel="Sent"
    />,
  );
  const alert = screen.getByRole("alert");
  expect(alert).toBeInTheDocument();
  expect(screen.getByText("Invalid code")).toBeInTheDocument();
});

test("shows resend button when onResend is provided", () => {
  render(
    <CodeInput
      value=""
      onChange={() => {}}
      onResend={() => {}}
      ariaLabel="Code"
      resendLabel="Resend code"
      resendingLabel="Code sent"
    />,
  );
  expect(
    screen.getByRole("button", { name: "Resend code" }),
  ).toBeInTheDocument();
});

test("disables resend button during cooldown", () => {
  render(
    <CodeInput
      value=""
      onChange={() => {}}
      onResend={() => {}}
      ariaLabel="Code"
      resendLabel="Resend"
      resendingLabel="Sent"
      resendCooldownSeconds={60}
    />,
  );
  const button = screen.getByRole("button");
  expect(button).toBeDisabled();
});

test("timer has aria-live=off", () => {
  render(
    <CodeInput
      value=""
      onChange={() => {}}
      onResend={() => {}}
      ariaLabel="Code"
      resendLabel="Resend"
      resendingLabel="Sent"
      resendCooldownSeconds={30}
    />,
  );
  const timer = screen.getByRole("timer");
  expect(timer).toHaveAttribute("aria-live", "off");
});
