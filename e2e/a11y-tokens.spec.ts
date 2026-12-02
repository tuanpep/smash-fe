import { expect, test } from "@playwright/test";

test("shared UI components meet touch target size requirements at 390px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dev/ui");

  const interactiveElements = page.locator(
    'button:not([aria-label="Open Next.js Dev Tools"]), a[href], input, select, textarea, [role="button"], [role="link"], [role="radio"]',
  );
  const count = await interactiveElements.count();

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
