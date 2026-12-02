import { expect, test } from "@playwright/test";

import en from "../messages/en.json";
import vi from "../messages/vi.json";

test("navigates release sections on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  const release = vi.Release;
  await expect(
    page.getByRole("heading", { name: release.title }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: vi.App.skipToContent }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const main = page.getByRole("main");
  await expect(
    main.getByRole("table", { name: release.changes }),
  ).toBeVisible();
  const nav = page.getByRole("navigation", { name: release.menu });
  await page.getByRole("button", { name: release.toggleMenu }).click();
  await expect(nav).toBeVisible();
  await nav.getByRole("textbox", { name: release.search }).fill("rà");
  await expect(
    nav.getByRole("link", { name: release.sections.changes, exact: true }),
  ).toHaveCount(0);
  await nav
    .getByRole("link", { name: release.sections.review, exact: true })
    .click();
  await expect(page).toHaveURL(/#review$/);
  await expect(
    main.getByRole("heading", { name: release.sections.review, exact: true }),
  ).toBeVisible();
  await expect(nav).toBeHidden();
  expect(
    await page.locator("body").evaluate((body) => body.scrollWidth),
  ).toBeLessThanOrEqual(375);
});

test("switches to English", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: vi.App.language }).click();
  await page
    .getByRole("listbox", { name: vi.App.language })
    .getByRole("option", { name: "English" })
    .click();
  await expect(
    page.getByRole("heading", { name: en.Release.title }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("marks the current section in desktop navigation", async ({ page }) => {
  await page.goto("/");
  const release = vi.Release;
  const nav = page.getByRole("navigation", { name: release.menu });
  await expect(
    nav.getByRole("link", { name: release.sections.changes, exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await nav.getByRole("textbox", { name: release.search }).fill("rà");
  await expect(
    nav.getByRole("link", { name: release.sections.review, exact: true }),
  ).toBeVisible();
  await expect(
    nav.getByRole("link", { name: release.sections.changes, exact: true }),
  ).toHaveCount(0);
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
