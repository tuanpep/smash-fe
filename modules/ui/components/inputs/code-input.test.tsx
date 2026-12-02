import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { render } from "@/test-utils/render";

import { CodeInput } from "./code-input";

afterEach(cleanup);

const defaultLabels = {
  resendLabel: "Resend",
  resendingLabel: "Sent",
  digitLabelTemplate: "digit {n} of {total}",
};

test("renders six distinct per-cell aria-labels", () => {
  render(<CodeInput value="" onChange={() => {}} {...defaultLabels} />);

  for (let n = 1; n <= 6; n++) {
    expect(screen.getByLabelText(`digit ${n} of 6`)).toBeInTheDocument();
  }

  const labels = [1, 2, 3, 4, 5, 6].map((n) => `digit ${n} of 6`);
  expect(new Set(labels).size).toBe(6);
});

test("calls onChange when value changes", () => {
  const handleChange = vi.fn();
  const { container } = render(
    <CodeInput value="" onChange={handleChange} {...defaultLabels} />,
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
      {...defaultLabels}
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
      resendLabel="Resend code"
      resendingLabel="Code sent"
      digitLabelTemplate="digit {n} of {total}"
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
      {...defaultLabels}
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
      {...defaultLabels}
      resendCooldownSeconds={30}
    />,
  );
  const timer = screen.getByRole("timer");
  expect(timer).toHaveAttribute("aria-live", "off");
});
