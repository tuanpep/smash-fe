import { expect, test } from "@playwright/test";

import messages from "../messages/vi.json";
import { openAppSettings } from "./helpers/settings";

test("heading and text are properly aligned", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", {
    name: messages.Match.feed.title,
  });
  const venue = page
    .getByTestId("match-card-m-q1-tonight")
    .getByText("Nhà thi đấu Quận 1");

  await expect(heading).toBeVisible();
  await expect(venue).toBeVisible();

  const headingBox = await heading.boundingBox();
  const venueBox = await venue.boundingBox();

  expect(headingBox).toBeTruthy();
  expect(venueBox).toBeTruthy();
  expect(headingBox!.y).toBeLessThan(venueBox!.y);
});

test("layout is narrow on mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");

  const heading = page.getByRole("heading", {
    name: messages.Match.feed.title,
  });
  const venue = page
    .getByTestId("match-card-m-q1-tonight")
    .getByText("Nhà thi đấu Quận 1");

  await expect(heading).toBeVisible();
  await expect(venue).toBeVisible();

  const bodyWidth = await page
    .locator("body")
    .evaluate((body) => body.scrollWidth);
  expect(bodyWidth).toBeLessThanOrEqual(375);
});

test("content renders in correct order", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", {
    name: messages.Match.feed.title,
  });
  const venue = page
    .getByTestId("match-card-m-q1-tonight")
    .getByText("Nhà thi đấu Quận 1");

  const headingBox = await heading.boundingBox();
  const venueBox = await venue.boundingBox();

  expect(headingBox).toBeTruthy();
  expect(venueBox).toBeTruthy();
  expect(headingBox!.y).toBeLessThan(venueBox!.y);
});

test("header controls maintain consistent height", async ({ page }) => {
  await page.goto("/");
  await openAppSettings(page);
  const language = page.getByRole("combobox", { name: messages.App.language });
  const toggle = page.getByRole("button", { name: messages.App.darkTheme });

  await expect(language).toBeVisible();
  await expect(toggle).toBeVisible();

  const languageBox = await language.boundingBox();
  const toggleBox = await toggle.boundingBox();

  expect(languageBox).toBeTruthy();
  expect(toggleBox).toBeTruthy();
  // Select (xs/24px) and ActionIcon differ in height; assert centers align.
  const languageCenterY = languageBox!.y + languageBox!.height / 2;
  const toggleCenterY = toggleBox!.y + toggleBox!.height / 2;
  expect(Math.abs(languageCenterY - toggleCenterY)).toBeLessThan(5);
});
