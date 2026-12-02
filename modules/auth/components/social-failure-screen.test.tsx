import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test, vi } from "vitest";

import en from "@/messages/en.json";
import { render } from "@/test-utils/render";

import { AuthClientProvider } from "../auth-client-context";
import { createFakeAuthClient } from "../client";
import type { SocialFailureState } from "../lib/social-state";

import { SocialFailureScreen } from "./social-failure-screen";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace, back: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  replace.mockReset();
});

function renderFailure(
  state: SocialFailureState,
  client = createFakeAuthClient({ sendDelayMs: 0 }),
) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <AuthClientProvider client={client}>
        <SocialFailureScreen state={state} />
      </AuthClientProvider>
    </NextIntlClientProvider>,
  );
}

describe("SocialFailureScreen", () => {
  const recoveryStates: SocialFailureState[] = [
    "google-cancelled",
    "google-error",
    "facebook-cancelled",
    "facebook-no-email",
  ];

  test.each(recoveryStates)(
    "%s offers Try again and Use an email code",
    async (state) => {
      renderFailure(state);
      expect(await screen.findByTestId("social-try-again")).toHaveTextContent(
        en.Common.retry,
      );
      expect(screen.getByTestId("social-use-email")).toHaveTextContent(
        en.Auth.social.useEmail,
      );
    },
  );

  test("facebook-no-email submits to verify-your-email", async () => {
    const client = createFakeAuthClient({
      sendDelayMs: 0,
      defaultResendCooldownSeconds: 45,
    });
    renderFailure("facebook-no-email", client);
    await screen.findByTestId("social-add-email");
    fireEvent.change(screen.getByTestId("social-add-email"), {
      target: { value: "new@example.com" },
    });
    fireEvent.click(screen.getByTestId("social-add-email-submit"));
    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith(
        expect.stringMatching(
          /\/auth\/verify\?email=new%40example\.com&cooldown=45&from=facebook-no-email/,
        ),
      );
    });
    const session = await client.getSession();
    expect(session?.user.email).toBe("new@example.com");
    expect(session?.user.isActive).toBe(false);
    expect(session?.user.emailVerified).toBe(false);
  });

  test("google-error shows body copy", async () => {
    renderFailure("google-error");
    expect(
      await screen.findByText(en.Auth.social.googleErrorBody),
    ).toBeTruthy();
  });

  test("mount rejection surfaces network-error alert", async () => {
    const client = createFakeAuthClient({ sendDelayMs: 0 });
    vi.spyOn(client, "beginPendingSocialIdentity").mockRejectedValue(
      new Error("offline"),
    );
    renderFailure("facebook-no-email", client);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(en.Common.networkBody);
    expect(screen.getByTestId("social-network-error")).toBeTruthy();
  });
});
