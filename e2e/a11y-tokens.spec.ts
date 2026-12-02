import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectNoAxeViolations(page: Page) {
  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2aa", "wcag21aa"])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
}

test("shared UI components meet touch target size requirements at 390px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dev/ui");
  await page.getByTestId("human-check-required").click();

  const interactiveElements = page.locator(
    'button:not([aria-label="Open Next.js Dev Tools"]), a[href], input, select, textarea, [role="button"], [role="link"], [role="radio"]',
  );
  const count = await interactiveElements.count();

  expect(count).toBeGreaterThan(0);

  const failedElements: string[] = [];

  for (let i = 0; i < count; i++) {
    const element = interactiveElements.nth(i);
    if (await element.isVisible()) {
      const box = await element.boundingBox();
      if (box && box.height < 44) {
        const tagName = await element.evaluate((el) => el.tagName);
        const textContent = await element.textContent();
        const ariaLabel = await element.getAttribute("aria-label");
        failedElements.push(
          `${tagName} (height: ${box.height}px, text: "${textContent?.trim()}", aria-label: "${ariaLabel}")`,
        );
      }
    }
  }

  expect(
    failedElements,
    `Interactive elements below 44px: ${failedElements.join(", ")}`,
  ).toEqual([]);
});

test("level badges meet WCAG AA contrast ratio (4.5:1) for all 9 levels", async ({
  page,
}) => {
  await page.goto("/dev/ui");

  const levelBadges = page.locator('[data-testid^="level-badge-"]');
  const count = await levelBadges.count();

  expect(count).toBeGreaterThan(0);
  await expectNoAxeViolations(page);
});

test("HumanCheck idle state shows status text and passes axe", async ({
  page,
}) => {
  await page.goto("/dev/ui");
  await page.getByTestId("human-check-idle").click();

  const status = page.getByText("Please verify you are human");
  await expect(status).toBeVisible();
  expect(await status.count()).toBeGreaterThan(0);

  await expectNoAxeViolations(page);
});

test("HumanCheck checking state shows status text and passes axe", async ({
  page,
}) => {
  await page.goto("/dev/ui");
  await page.getByTestId("human-check-checking").click();

  const status = page.getByText("Checking…");
  await expect(status).toBeVisible();
  expect(await status.count()).toBeGreaterThan(0);

  await expectNoAxeViolations(page);
});

test("HumanCheck passed state shows status text and passes axe", async ({
  page,
}) => {
  await page.goto("/dev/ui");
  await page.getByTestId("human-check-passed").click();

  const status = page.getByText("Verification passed");
  await expect(status).toBeVisible();
  expect(await status.count()).toBeGreaterThan(0);

  await expectNoAxeViolations(page);
});

test("HumanCheck failed state shows alert, retry, and passes axe", async ({
  page,
}) => {
  await page.goto("/dev/ui");
  await page.getByTestId("human-check-failed").click();

  const section = page.getByTestId("human-check-section");
  const alert = section.getByRole("alert");
  await expect(alert).toBeVisible();
  expect(await alert.count()).toBeGreaterThan(0);
  await expect(alert.getByText("Verification failed")).toBeVisible();
  await expect(
    section.getByText("Human check failed — try again"),
  ).toBeVisible();
  await expect(
    section.getByRole("button", { name: "Retry verification" }),
  ).toBeVisible();

  await expectNoAxeViolations(page);
});

test("HumanCheck expired state shows alert, retry, and passes axe", async ({
  page,
}) => {
  await page.goto("/dev/ui");
  await page.getByTestId("human-check-expired").click();

  const section = page.getByTestId("human-check-section");
  const alert = section.getByRole("alert");
  await expect(alert).toBeVisible();
  expect(await alert.count()).toBeGreaterThan(0);
  await expect(alert.getByText("Verification expired")).toBeVisible();
  await expect(
    section.getByText("Human check expired — try again"),
  ).toBeVisible();
  await expect(
    section.getByRole("button", { name: "Retry verification" }),
  ).toBeVisible();

  await expectNoAxeViolations(page);
});

test("HumanCheck required state shows sign-in link and passes axe", async ({
  page,
}) => {
  await page.goto("/dev/ui");
  await page.getByTestId("human-check-required").click();

  const link = page.getByRole("link", { name: "Or sign in to join" });
  await expect(link).toBeVisible();
  expect(await link.count()).toBeGreaterThan(0);

  await expectNoAxeViolations(page);
});

test("CodeInput error state shows alert and passes axe", async ({ page }) => {
  await page.goto("/dev/ui");
  await page.getByTestId("code-input-show-error").click();

  const section = page.getByTestId("code-input-section");
  const alert = section.getByRole("alert");
  await expect(alert).toBeVisible();
  expect(await alert.count()).toBeGreaterThan(0);
  await expect(section.getByText("Invalid verification code")).toBeVisible();

  await expectNoAxeViolations(page);
});
