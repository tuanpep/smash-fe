import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test } from "vitest";

import en from "@/messages/en.json";
import { ProfileReputation } from "@/modules/reputation/components/profile-reputation";
import { ReputationClientProvider } from "@/modules/reputation/reputation-client-context";
import { render } from "@/test-utils/render";

import { createFakeProfileClient, createMeFixture } from "../lib/client";
import { ProfileClientProvider } from "../profile-client-context";

import { ProfileScreen } from "./profile-screen";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function renderProfile(
  client = createFakeProfileClient({
    me: createMeFixture({
      userId: "u-profile",
      email: "member@example.com",
      profile: {
        display_name: null,
        avatar_url: null,
        level: null,
        area_code: null,
      },
    }),
  }),
) {
  return {
    client,
    ...render(
      <NextIntlClientProvider locale="en" messages={en}>
        <ProfileClientProvider client={client}>
          <ReputationClientProvider>
            <ProfileScreen
              reputation={<ProfileReputation userId="u-profile" />}
            />
          </ReputationClientProvider>
        </ProfileClientProvider>
      </NextIntlClientProvider>,
    ),
  };
}

describe("ProfileScreen", () => {
  test("completeness card shows n of 4 and chips open the right fields", async () => {
    renderProfile();

    expect(await screen.findByTestId("profile-completeness-card")).toBeTruthy();
    expect(screen.getByText("0 of 4 done")).toBeTruthy();

    const chips = screen.getByTestId("profile-completeness-chips");
    expect(within(chips).getByTestId("profile-chip-name")).toBeTruthy();
    expect(within(chips).getByTestId("profile-chip-avatar")).toBeTruthy();
    expect(within(chips).getByTestId("profile-chip-level")).toBeTruthy();
    expect(within(chips).getByTestId("profile-chip-area")).toBeTruthy();

    fireEvent.click(within(chips).getByTestId("profile-chip-name"));
    expect(await screen.findByTestId("profile-name-input")).toBeTruthy();
  });

  test("chip for level opens level editor; chip for area opens area editor", async () => {
    renderProfile();
    await screen.findByTestId("profile-completeness-card");

    fireEvent.click(screen.getByTestId("profile-chip-level"));
    expect(await screen.findByTestId("profile-level-save")).toBeTruthy();

    fireEvent.click(screen.getByTestId("profile-level-save"));
    await waitFor(() => {
      expect(screen.queryByTestId("profile-level-save")).toBeNull();
    });

    fireEvent.click(screen.getByTestId("profile-chip-area"));
    expect(await screen.findByTestId("profile-area-select")).toBeTruthy();
  });

  test("chip for avatar focuses the upload control", async () => {
    renderProfile();
    await screen.findByTestId("profile-avatar-upload");
    fireEvent.click(screen.getByTestId("profile-chip-avatar"));
    expect(screen.getByTestId("profile-avatar-upload")).toHaveFocus();
  });

  test("PATCH body contains only changed fields; empty save sends nothing", async () => {
    const { client } = renderProfile(
      createFakeProfileClient({
        me: createMeFixture({
          userId: "u-patch",
          profile: { display_name: "Minh", level: "tb" },
        }),
      }),
    );

    await screen.findByTestId("profile-edit-name");
    fireEvent.click(screen.getByTestId("profile-edit-name"));
    const input = await screen.findByTestId("profile-name-input");
    fireEvent.change(input, { target: { value: "Minh" } });
    fireEvent.click(screen.getByTestId("profile-name-save"));

    await waitFor(() => {
      expect(client.patchCallCount).toBe(0);
    });

    fireEvent.click(screen.getByTestId("profile-edit-name"));
    const input2 = await screen.findByTestId("profile-name-input");
    fireEvent.change(input2, { target: { value: "Minh Anh" } });
    fireEvent.click(screen.getByTestId("profile-name-save"));

    await waitFor(() => {
      expect(client.patchCallCount).toBe(1);
      expect(client.lastPatch).toEqual({ display_name: "Minh Anh" });
    });
  });

  test("avatar states uploading, failed and saved render", async () => {
    const client = createFakeProfileClient({
      uploadDelayMs: 80,
      failNextUpload: true,
      me: createMeFixture({
        userId: "u-avatar",
        profile: { display_name: "Minh" },
      }),
    });
    renderProfile(client);

    await screen.findByTestId("profile-avatar-upload");

    const fileInput =
      document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(fileInput).toBeTruthy();

    const failFile = new File([new Uint8Array(10)], "x.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(fileInput!, { target: { files: [failFile] } });
    expect(
      await screen.findByTestId("profile-avatar-state-failed"),
    ).toBeTruthy();
    expect(screen.getByText(en.Profile.avatarFailed)).toBeTruthy();

    const okFile = new File([new Uint8Array(10)], "ok.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(fileInput!, { target: { files: [okFile] } });
    expect(screen.getByTestId("profile-avatar-state-uploading")).toBeTruthy();
    expect(
      await screen.findByTestId("profile-avatar-state-saved"),
    ).toBeTruthy();
  });

  test("dismiss remembers the completeness card", async () => {
    renderProfile();
    const card = await screen.findByTestId("profile-completeness-card");
    fireEvent.click(
      screen.getByRole("button", { name: en.Profile.card.dismiss }),
    );
    await waitFor(() => {
      expect(card).not.toBeInTheDocument();
    });
  });
});
