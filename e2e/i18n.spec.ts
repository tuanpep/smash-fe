import { expect, test } from "@playwright/test";

import { openAppSettings } from "./helpers/settings";

test("defaults to Vietnamese locale", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await openAppSettings(page);
  await expect(page.getByRole("combobox", { name: "Ngôn ngữ" })).toHaveValue(
    "Tiếng Việt",
  );
});

test("persists locale in cookie after reload", async ({ page }) => {
  await page.goto("/");
  await openAppSettings(page);
  await page.getByRole("combobox", { name: "Ngôn ngữ" }).click();
  await page.getByRole("option", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.reload();
  await openAppSettings(page);
  await expect(page.getByRole("combobox", { name: "Language" })).toHaveValue(
    "English",
  );
});

test("unsupported cookie falls back to Vietnamese", async ({
  page,
  context,
}) => {
  const baseURL = test.info().project.use.baseURL ?? "http://localhost:3000";
  await context.addCookies([{ name: "DX_LOCALE", value: "fr", url: baseURL }]);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
});
