import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { AuthClientProvider } from "../auth-client-context";
import { createFakeAuthClient } from "../client";

import { WelcomeScreen } from "./welcome-screen";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn(), back: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  push.mockReset();
});

function renderWelcome(
  client = createFakeAuthClient({
    sendDelayMs: 50,
    defaultResendCooldownSeconds: 45,
  }),
  next: string | null = null,
) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <AuthClientProvider client={client}>
        <WelcomeScreen next={next} />
      </AuthClientProvider>
    </NextIntlClientProvider>,
  );
}

describe("WelcomeScreen", () => {
  test("autofocuses the email field", () => {
    renderWelcome();
    expect(screen.getByTestId("auth-email")).toHaveFocus();
  });

  test("email-required on empty submit", async () => {
    renderWelcome();
    fireEvent.click(screen.getByTestId("auth-send-code"));
    expect(await screen.findByText(en.Auth.welcome.emailRequired)).toBeTruthy();
  });

  test("email-invalid on bad address", async () => {
    renderWelcome();
    fireEvent.change(screen.getByTestId("auth-email"), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByTestId("auth-send-code"));
    expect(await screen.findByText(en.Auth.welcome.emailInvalid)).toBeTruthy();
  });

  test("sending state then navigates with cooldown from API and sanitized next", async () => {
    renderWelcome(
      createFakeAuthClient({
        sendDelayMs: 200,
        defaultResendCooldownSeconds: 45,
      }),
      "/me/matches",
    );
    fireEvent.change(screen.getByTestId("auth-email"), {
      target: { value: "ok@example.com" },
    });
    fireEvent.click(screen.getByTestId("auth-send-code"));
    expect(screen.getByText(en.Auth.welcome.sending)).toBeTruthy();
    await waitFor(() => {
      expect(push).toHaveBeenCalledWith(
        expect.stringMatching(
          /\/auth\/code\?email=ok%40example\.com&cooldown=45&next=%2Fme%2Fmatches/,
        ),
      );
    });
  });

  test("drops unsafe next instead of forwarding it", async () => {
    renderWelcome(
      createFakeAuthClient({
        sendDelayMs: 0,
        defaultResendCooldownSeconds: 45,
      }),
      "https://evil.example",
    );
    fireEvent.change(screen.getByTestId("auth-email"), {
      target: { value: "ok@example.com" },
    });
    fireEvent.click(screen.getByTestId("auth-send-code"));
    await waitFor(() => {
      expect(push).toHaveBeenCalledWith(
        "/auth/code?email=ok%40example.com&cooldown=45",
      );
    });
  });

  test("rate-limited state", async () => {
    renderWelcome(createFakeAuthClient({ sendDelayMs: 0 }));
    fireEvent.change(screen.getByTestId("auth-email"), {
      target: { value: "rate@example.com" },
    });
    fireEvent.click(screen.getByTestId("auth-send-code"));
    expect(
      await screen.findByText(/Too many code requests\. Try again in 1:30/),
    ).toBeTruthy();
  });

  test("network-error state", async () => {
    renderWelcome(createFakeAuthClient({ sendDelayMs: 0 }));
    fireEvent.change(screen.getByTestId("auth-email"), {
      target: { value: "network@example.com" },
    });
    fireEvent.click(screen.getByTestId("auth-send-code"));
    expect(await screen.findByText(en.Common.networkBody)).toBeTruthy();
  });

  test("shows Google, Facebook, and browse without signing in", () => {
    renderWelcome();
    expect(screen.getByTestId("auth-google")).toBeTruthy();
    expect(screen.getByTestId("auth-facebook")).toBeTruthy();
    expect(screen.getByTestId("auth-browse")).toHaveAttribute("href", "/");
  });
});
