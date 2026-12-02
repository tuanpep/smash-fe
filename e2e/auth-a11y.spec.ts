import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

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

test.describe("auth axe (serious/critical)", () => {
  test.beforeEach(async ({ page }) => {
    await useEnglish(page);
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test("/auth has no serious or critical axe violations", async ({ page }) => {
    await page.goto("/auth");
    await expect(page.getByTestId("auth-email")).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("code default has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await expect(page.getByTestId("auth-code-screen")).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("code wrong has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await fillPin(page, "111111");
    await expect(page.getByText(/Incorrect code/)).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("code expired has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await fillPin(page, "222222");
    await expect(page.getByText(/expired/)).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("code locked has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await fillPin(page, "333333");
    await expect(page.getByText(/Too many wrong attempts/)).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("code resend-limited has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=resend-limit%40example.com&cooldown=0");
    await page.getByTestId("code-input-resend").click();
    await expect(page.getByText(/Too many codes sent/)).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("code after-resend has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await page.getByTestId("code-input-resend").click();
    await expect(page.getByTestId("auth-code-resent")).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });
});
