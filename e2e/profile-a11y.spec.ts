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

/**
 * Drawer overlays make axe sample washed filled-button label colors while
 * getComputedStyle is white on primary. Hide overlay paint for the scan only.
 */
async function neutralizeSheetOverlayForAxe(page: Page) {
  await page.evaluate(() => {
    document
      .querySelectorAll<HTMLElement>(
        ".mantine-Overlay-root, .mantine-Drawer-overlay, .mantine-Modal-overlay",
      )
      .forEach((el) => {
        el.style.setProperty("display", "none", "important");
      });
  });
}

/**
 * No tag filter — Gatekeeper requires serious/critical = 0 including wcag2a
 * rules such as button-name and aria-progressbar-name.
 */
async function expectNoSeriousAxeViolations(
  page: Page,
  options?: { include?: string },
) {
  let builder = new AxeBuilder({ page });
  if (options?.include) {
    // Sheet-open scans: only the dialog. Content behind the drawer is still
    // in the a11y tree and axe mis-samples its colors through the overlay.
    builder = builder.include(options.include);
  }
  const results = await builder.analyze();
  const blocking = results.violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  );
  expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
}

test.describe("profile axe (serious/critical, no tag filter)", () => {
  test.beforeEach(async ({ page }) => {
    await useEnglish(page);
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test("/profile default has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/profile");
    await expect(page.getByTestId("profile-page")).toBeVisible();
    await expect(
      page.getByRole("progressbar", { name: "Profile completeness" }),
    ).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("avatar failed state uses text-safe error contrast", async ({
    page,
  }) => {
    await page.goto("/profile");
    await expect(page.getByTestId("profile-avatar-upload")).toBeVisible();
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: "huge.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
    });
    await expect(page.getByTestId("profile-avatar-state-failed")).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("name editor sheet has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/profile");
    await page.getByTestId("profile-edit-name").click();
    await expect(page.getByTestId("profile-name-input")).toBeVisible();
    await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
    await neutralizeSheetOverlayForAxe(page);
    await expectNoSeriousAxeViolations(page, { include: '[role="dialog"]' });
  });

  test("level editor sheet has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/profile");
    await page.getByTestId("profile-edit-level").click();
    await expect(page.getByTestId("profile-level-save")).toBeVisible();
    await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
    await neutralizeSheetOverlayForAxe(page);
    await expectNoSeriousAxeViolations(page, { include: '[role="dialog"]' });
  });

  test("area editor sheet has no serious or critical axe violations", async ({
    page,
  }) => {
    await page.goto("/profile");
    await page.getByTestId("profile-edit-area").click();
    await expect(page.getByTestId("profile-area-select")).toBeVisible();
    await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
    await neutralizeSheetOverlayForAxe(page);
    await expectNoSeriousAxeViolations(page, { include: '[role="dialog"]' });
  });
});
