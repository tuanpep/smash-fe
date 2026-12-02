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

async function dismissOverlay(page: Page) {
  const drawer = page.locator(".mantine-Drawer-overlay");
  if ((await drawer.count()) > 0) {
    await drawer.first().click({ position: { x: 8, y: 8 }, force: true });
    return;
  }
  await page
    .locator(".mantine-Modal-overlay")
    .first()
    .click({ position: { x: 8, y: 8 }, force: true });
}

test.describe("JIT prompts a11y and dismiss", () => {
  test.beforeEach(async ({ page }) => {
    await useEnglish(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/dev/prompts");
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("/dev/prompts has main landmark and no serious axe violations", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", { name: "Just-in-time prompts" }),
    ).toBeVisible();
    await expectNoSeriousAxeViolations(page);
  });

  test("level sheet: title is focusable; X returns focus to opener; axe clean", async ({
    page,
  }) => {
    const opener = page.getByTestId("prompt-join-range");
    await opener.click();
    const sheet = page.getByTestId("prompt-level-sheet");
    await expect(sheet).toBeVisible();
    const title = page.getByTestId("prompt-level-sheet-title");
    await expect(title).toBeVisible();
    await expect(title).toHaveAttribute("tabindex", "-1");
    await expectNoSeriousAxeViolations(page);
    await page.getByRole("button", { name: "Close" }).click();
    await expect(sheet).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("level sheet: Escape closes and returns focus", async ({ page }) => {
    const opener = page.getByTestId("prompt-join-range");
    await opener.click();
    await expect(page.getByTestId("prompt-level-sheet")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("prompt-level-sheet")).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("level sheet: backdrop closes and returns focus", async ({ page }) => {
    const opener = page.getByTestId("prompt-join-range");
    await opener.click();
    await expect(page.getByTestId("prompt-level-sheet")).toBeVisible();
    await dismissOverlay(page);
    await expect(page.getByTestId("prompt-level-sheet")).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("mismatch and host sheets axe; Not now returns focus", async ({
    page,
  }) => {
    await page.getByTestId("dev-set-mismatch-level").click();
    await page.getByTestId("prompt-join-mismatch").click();
    await expect(page.getByTestId("prompt-mismatch-sheet")).toBeVisible();
    await expectNoSeriousAxeViolations(page);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("prompt-mismatch-sheet")).toBeHidden();

    const hostOpener = page.getByTestId("prompt-host-trigger");
    await hostOpener.click();
    await expect(page.getByTestId("prompt-host-sheet")).toBeVisible();
    await expectNoSeriousAxeViolations(page);
    await page.getByTestId("prompt-host-not-now").click();
    await expect(page.getByTestId("prompt-host-sheet")).toBeHidden();
    await expect(hostOpener).toBeFocused();
  });
});
