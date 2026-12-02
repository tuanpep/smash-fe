import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { AuthClientProvider } from "../auth-client-context";
import { createFakeAuthClient, type AuthClient } from "../client";

import { VerifyEmailScreen } from "./verify-email-screen";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
}));

afterEach(() => {
  cleanup();
});

function renderVerify(
  client: AuthClient,
  options: { email?: string; cooldown?: number } = {},
) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <AuthClientProvider client={client}>
        <VerifyEmailScreen
          email={options.email ?? "ok@example.com"}
          initialCooldownSeconds={options.cooldown ?? 0}
        />
      </AuthClientProvider>
    </NextIntlClientProvider>,
  );
}

describe("VerifyEmailScreen", () => {
  test("double-click resend only sends one code request", async () => {
    const client = createFakeAuthClient({
      sendDelayMs: 200,
      defaultResendCooldownSeconds: 45,
    });
    const sendSpy = vi.spyOn(client, "sendEmailCode");
    renderVerify(client, { cooldown: 0 });
    await screen.findByTestId("verify-your-email");
    const resend = screen.getByTestId("code-input-resend");
    fireEvent.click(resend);
    fireEvent.click(resend);
    await waitFor(() => {
      expect(sendSpy).toHaveBeenCalledTimes(1);
    });
  });

  test("mount rejection surfaces network-error alert", async () => {
    const client = createFakeAuthClient({ sendDelayMs: 0 });
    vi.spyOn(client, "beginPendingSocialIdentity").mockRejectedValue(
      new Error("offline"),
    );
    renderVerify(client, { email: "fresh@example.com", cooldown: 0 });
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(en.Common.networkBody);
  });
});
