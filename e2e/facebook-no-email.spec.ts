import AxeBuilder from "@axe-core/playwright";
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

async function expectNoSeriousAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2aa", "wcag21aa"])
    .analyze();
  const blocking = results.violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  );
  expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
}

async function expectTouchTargetsAtLeast44(page: Page) {
  const interactive = page.locator(
    'main button:not([aria-label="Open Next.js Dev Tools"]), main a[href], main input',
  );
  const count = await interactive.count();
  expect(count).toBeGreaterThan(0);
  const failed: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const el = interactive.nth(i);
    if (!(await el.isVisible())) continue;
    const box = await el.boundingBox();
    if (box && box.height < 44) {
      const text = (await el.textContent())?.trim() ?? "";
      failed.push(
        `${text || (await el.getAttribute("data-testid"))} h=${box.height}`,
      );
    }
  }
  expect(failed, `Touch targets <44px: ${failed.join("; ")}`).toEqual([]);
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
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByTestId("auth-title")).toBeVisible();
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

  test("document title follows social failure state", async ({ page }) => {
    await page.goto("/auth/social?state=google-cancelled");
    await expect(page).toHaveTitle(`${en.Auth.social.googleCancelled} | Smash`);
    await page.goto("/auth/social?state=facebook-no-email");
    await expect(page).toHaveTitle(`${en.Auth.social.addEmailTitle} | Smash`);
  });

  test("facebook-no-email ends at verify-your-email with actions gated", async ({
    page,
  }) => {
    await page.goto("/auth/social?state=facebook-no-email");
    await expect(
      page.getByTestId("social-failure-facebook-no-email"),
    ).toBeVisible();
    await expect(page.getByTestId("auth-title")).toHaveText(
      en.Auth.social.addEmailTitle,
    );
    await expect(page.getByText(en.Auth.social.addEmailBody)).toBeVisible();

    await page.getByTestId("social-add-email").fill("pending@example.com");
    await page.getByTestId("social-add-email-submit").click();

    await expect(page).toHaveURL(
      /\/auth\/verify\?email=pending%40example\.com/,
    );
    const verify = page.getByTestId("verify-your-email");
    await expect(verify).toBeVisible();
    await expect(
      page.getByRole("heading", { name: en.Auth.inactive.title }),
    ).toBeVisible();
    await expect(page.getByTestId("member-action-join")).toBeDisabled();
    await expect(page.getByTestId("member-action-host")).toBeDisabled();
    await expect(page.getByTestId("member-action-follow")).toBeDisabled();

    await fillPin(page, "000000");
    await expect(page.getByTestId("verify-success")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: en.Auth.social.verifiedTitle }),
    ).toBeFocused();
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

test.describe("FE-13 a11y (axe + touch)", () => {
  test.beforeEach(async ({ page }) => {
    await useEnglish(page);
  });

  for (const width of [390, 360] as const) {
    for (const state of failureStates) {
      test(`${state} at ${width}px: axe + touch targets`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/auth/social?state=${state}`);
        await expect(page.getByRole("main")).toBeVisible();
        if (state !== "facebook-no-email") {
          await expect(page.getByTestId("auth-title")).toBeFocused();
        }
        await expectTouchTargetsAtLeast44(page);
        await expectNoSeriousAxeViolations(page);
      });
    }

    test(`verify-your-email inactive at ${width}px: axe + touch`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      // Direct load avoids soft-nav stacking with the 03 screen under
      // cacheComponents / partialPrefetching.
      await page.goto("/auth/verify?email=pending%40example.com&cooldown=45");
      await expect(page.getByTestId("verify-your-email")).toBeVisible();
      await expect(
        page.getByRole("heading", { name: en.Auth.inactive.title }),
      ).toBeVisible();
      await expectTouchTargetsAtLeast44(page);
      await expectNoSeriousAxeViolations(page);
    });
  }
});
