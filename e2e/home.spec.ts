import { expect, test } from "@playwright/test";

import en from "../messages/en.json";
import vi from "../messages/vi.json";

test("displays home page placeholder", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: vi.Home.title }),
  ).toBeVisible();
  await expect(page.getByText(vi.Home.empty)).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: vi.App.skipToContent }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("switches to English", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: vi.App.language }).click();
  await page
    .getByRole("listbox", { name: vi.App.language })
    .getByRole("option", { name: "English" })
    .click();
  await expect(
    page.getByRole("heading", { name: en.Home.title }),
  ).toBeVisible();
  await expect(page.getByText(en.Home.empty)).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("home page is narrow on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: vi.Home.title }),
  ).toBeVisible();
  expect(
    await page.locator("body").evaluate((body) => body.scrollWidth),
  ).toBeLessThanOrEqual(375);
});

test("old showcase routes no longer exist", async ({ request }) => {
  for (const path of [
    "/showcase",
    "/showcase/components",
    "/showcase/dashboard",
    "/components/button",
    "/components/not-a-component",
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
