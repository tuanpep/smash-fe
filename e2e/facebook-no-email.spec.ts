import { expect, test, type Page } from "@playwright/test";

import en from "../messages/en.json";

async function useEnglish(page: Page) {
  await page.context().addCookies([
    {
      name: "DX_LOCALE",
      value: "en",
      domain: "localhost",
      path: "/",
    },
  ]);
}

async function fillPin(page: Page, code: string) {
  const first = page.getByTestId("code-input-pins").locator("input").first();
  await expect(first).toBeVisible();
  await first.click();
  await first.pressSequentially(code, { delay: 20 });
}

const failureStates = [
  "google-cancelled",
  "google-error",
  "facebook-cancelled",
  "facebook-no-email",
] as const;

test.describe("FE-13 social failure screens (03)", () => {
  test.beforeEach(async ({ page }) => {
    await useEnglish(page);
    await page.setViewportSize({ width: 390, height: 844 });
  });

  for (const state of failureStates) {
    test(`${state}: offers Try again and Use an email code`, async ({
      page,
    }) => {
      await page.goto(`/auth/social?state=${state}`);
      await expect(page.getByTestId("social-try-again")).toBeVisible();
      await expect(page.getByTestId("social-try-again")).toHaveText(
        en.Common.retry,
      );
      await expect(page.getByTestId("social-use-email")).toBeVisible();
      await expect(page.getByTestId("social-use-email")).toHaveText(
        en.Auth.social.useEmail,
      );
      await expect(page.getByTestId("social-use-email")).toHaveAttribute(
        "href",
        "/auth",
      );
    });
  }

  test("facebook-no-email ends at verify-your-email with actions gated", async ({
    page,
  }) => {
    await page.goto("/auth/social?state=facebook-no-email");
    await expect(
      page.getByTestId("social-failure-facebook-no-email"),
    ).toBeVisible();
    await expect(page.getByText(en.Auth.social.addEmailTitle)).toBeVisible();
    await expect(page.getByText(en.Auth.social.addEmailBody)).toBeVisible();

    await page.getByTestId("social-add-email").fill("pending@example.com");
    await page.getByTestId("social-add-email-submit").click();

    await expect(page).toHaveURL(
      /\/auth\/verify\?email=pending%40example\.com/,
    );
    await expect(page.getByTestId("verify-your-email")).toBeVisible();
    await expect(page.getByTestId("member-action-join")).toBeDisabled();
    await expect(page.getByTestId("member-action-host")).toBeDisabled();
    await expect(page.getByTestId("member-action-follow")).toBeDisabled();

    await fillPin(page, "000000");
    await expect(page.getByTestId("verify-success")).toBeVisible();
    await expect(page.getByTestId("member-action-join")).toBeEnabled();
    await expect(page.getByTestId("member-action-host")).toBeEnabled();
    await expect(page.getByTestId("member-action-follow")).toBeEnabled();
  });

  test('messages have no "already has an account" outside Upgrade.conflict', async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    for (const file of ["en.json", "vi.json"]) {
      const text = readFileSync(join(process.cwd(), "messages", file), "utf8");
      const matches = [...text.matchAll(/already has an account/gi)];
      for (const match of matches) {
        const around = text.slice(
          Math.max(0, match.index! - 80),
          match.index! + 80,
        );
        expect(around).toMatch(/conflict/i);
      }
    }
  });
});
