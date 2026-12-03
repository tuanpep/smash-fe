import { expect, type Page } from "@playwright/test";

export async function openAppSettings(page: Page) {
  await page.getByTestId("app-open-settings").click();
  await expect(page.getByTestId("app-settings-sheet")).toBeVisible();
}
