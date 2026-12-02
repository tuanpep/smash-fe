import { expect, test } from "@playwright/test";

import messages from "../messages/vi.json";

test("heading and text are properly aligned", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: messages.Home.title });
  const text = page.getByText(messages.Home.empty);

  await expect(heading).toBeVisible();
  await expect(text).toBeVisible();

  const headingBox = await heading.boundingBox();
  const textBox = await text.boundingBox();

  expect(headingBox).toBeTruthy();
  expect(textBox).toBeTruthy();
  expect(headingBox!.y).toBeLessThan(textBox!.y);
});

test("layout is narrow on mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");

  const heading = page.getByRole("heading", { name: messages.Home.title });
  const text = page.getByText(messages.Home.empty);

  await expect(heading).toBeVisible();
  await expect(text).toBeVisible();

  const bodyWidth = await page
    .locator("body")
    .evaluate((body) => body.scrollWidth);
  expect(bodyWidth).toBeLessThanOrEqual(375);
});

test("content renders in correct order", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: messages.Home.title });
  const text = page.getByText(messages.Home.empty);

  const headingBox = await heading.boundingBox();
  const textBox = await text.boundingBox();

  expect(headingBox).toBeTruthy();
  expect(textBox).toBeTruthy();
  expect(headingBox!.y).toBeLessThan(textBox!.y);
});

test("header controls maintain consistent height", async ({ page }) => {
  await page.goto("/");
  const language = page.getByRole("combobox", { name: messages.App.language });
  const toggle = page.getByRole("button", { name: messages.App.darkTheme });

  await expect(language).toBeVisible();
  await expect(toggle).toBeVisible();

  const languageBox = await language.boundingBox();
  const toggleBox = await toggle.boundingBox();

  expect(languageBox).toBeTruthy();
  expect(toggleBox).toBeTruthy();
  expect(Math.abs(languageBox!.y - toggleBox!.y)).toBeLessThan(5);
});
