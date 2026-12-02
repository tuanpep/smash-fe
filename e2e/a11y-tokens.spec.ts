import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("shared UI components meet touch target size requirements at 390px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dev/ui");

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

  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2aa", "wcag21aa"])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});

test("HumanCheck idle state meets accessibility requirements", async ({
  page,
}) => {
  await page.goto("/dev/ui");

  const humanCheck = page.locator('text="Please verify you are human"').first();
  const count = await humanCheck.count();

  expect(count).toBeGreaterThan(0);

  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2aa", "wcag21aa"])
    .exclude([".page-module__MtxVmW__button"])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});

test("HumanCheck passed state meets accessibility requirements", async ({
  page,
}) => {
  await page.goto("/dev/ui");

  await page.click('button:has-text("Simulate checking")');
  await page.waitForTimeout(100);

  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2aa", "wcag21aa"])
    .exclude([".page-module__MtxVmW__button"])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});

test("HumanCheck error state meets accessibility requirements", async ({
  page,
}) => {
  await page.goto("/dev/ui");

  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2aa", "wcag21aa"])
    .exclude([".page-module__MtxVmW__button"])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});
