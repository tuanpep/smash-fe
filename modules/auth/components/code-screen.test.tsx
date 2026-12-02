import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { AuthClientProvider } from "../auth-client-context";
import { createFakeAuthClient } from "../client";

import { CodeScreen } from "./code-screen";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
}));

afterEach(() => {
  cleanup();
});

function renderCode(
  client = createFakeAuthClient({
    verifyDelayMs: 80,
    resendDelayMs: 0,
    defaultResendCooldownSeconds: 45,
  }),
  options: { email?: string; cooldown?: number } = {},
) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <AuthClientProvider client={client}>
        <CodeScreen
          email={options.email ?? "ok@example.com"}
          initialCooldownSeconds={options.cooldown ?? 0}
        />
      </AuthClientProvider>
    </NextIntlClientProvider>,
  );
}

function getPinInputs() {
  const pin = screen.getByTestId("auth-code-pin");
  return within(pin).getAllByRole("textbox");
}

function typeCode(code: string) {
  const inputs = getPinInputs();
  expect(inputs.length).toBe(6);
  for (let i = 0; i < code.length; i += 1) {
    fireEvent.input(inputs[i]!, { target: { value: code[i] } });
  }
}

describe("CodeScreen", () => {
  test("PinInput exposes one-time-code autocomplete and numeric inputmode", () => {
    renderCode();
    for (const input of getPinInputs()) {
      expect(input).toHaveAttribute("autocomplete", "one-time-code");
      expect(input).toHaveAttribute("inputmode", "numeric");
    }
  });

  test("countdown timer uses role=timer and aria-live=off with API cooldown", () => {
    renderCode(undefined, { cooldown: 45 });
    const timer = screen.getByRole("timer");
    expect(timer).toHaveAttribute("aria-live", "off");
    expect(timer.textContent).toMatch(/45/);
  });

  test("wrong code clears cells, shows attempts, focuses first cell", async () => {
    renderCode(createFakeAuthClient({ verifyDelayMs: 0 }));
    typeCode("111111");
    expect(
      await screen.findByText(/Incorrect code\. 2 attempts left\./),
    ).toBeTruthy();
    await waitFor(() => {
      const inputs = getPinInputs();
      for (const input of inputs) {
        expect(input).toHaveValue("");
      }
      expect(inputs[0]).toHaveFocus();
    });
  });

  test("verifying then success", async () => {
    renderCode(createFakeAuthClient({ verifyDelayMs: 100 }));
    typeCode("000000");
    expect(await screen.findByText(en.Auth.code.verifying)).toBeTruthy();
    expect(await screen.findByText(en.Auth.code.verified)).toBeTruthy();
  });

  test("expired keeps Google, Facebook, and use a different email", async () => {
    renderCode(createFakeAuthClient({ verifyDelayMs: 0 }));
    typeCode("222222");
    expect(await screen.findByText(en.Auth.code.expired)).toBeTruthy();
    expect(screen.getByTestId("auth-google")).toBeTruthy();
    expect(screen.getByTestId("auth-facebook")).toBeTruthy();
    expect(screen.getByTestId("auth-use-other-email")).toBeTruthy();
  });

  test("locked keeps recovery actions", async () => {
    renderCode(createFakeAuthClient({ verifyDelayMs: 0 }));
    typeCode("333333");
    expect(await screen.findByText(/Too many wrong attempts/)).toBeTruthy();
    expect(screen.getByTestId("auth-google")).toBeTruthy();
    expect(screen.getByTestId("auth-facebook")).toBeTruthy();
    expect(screen.getByTestId("auth-use-other-email")).toBeTruthy();
  });

  test("resend-limited keeps recovery actions", async () => {
    renderCode(createFakeAuthClient({ verifyDelayMs: 0, resendDelayMs: 0 }), {
      email: "resend-limit@example.com",
      cooldown: 0,
    });
    fireEvent.click(screen.getByTestId("auth-code-resend"));
    expect(await screen.findByText(/Too many codes sent/)).toBeTruthy();
    expect(screen.getByTestId("auth-google")).toBeTruthy();
    expect(screen.getByTestId("auth-facebook")).toBeTruthy();
    expect(screen.getByTestId("auth-use-other-email")).toBeTruthy();
  });

  test("resend applies cooldown from API response", async () => {
    renderCode(
      createFakeAuthClient({
        resendDelayMs: 0,
        defaultResendCooldownSeconds: 45,
      }),
      { cooldown: 0 },
    );
    fireEvent.click(screen.getByTestId("auth-code-resend"));
    await waitFor(() => {
      expect(screen.getByRole("timer").textContent).toMatch(/45/);
    });
  });
});
