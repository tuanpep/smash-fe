import { expect, test } from "@playwright/test";

import messages from "../messages/vi.json";

test("match feed displays on home", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: messages.Match.feed.title }),
  ).toBeVisible();
  await expect(page.getByTestId("match-feed")).toBeVisible();
  await expect(page.getByTestId("match-card-m-q1-tonight")).toBeVisible();
});

test("match feed content is in Vietnamese by default", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: messages.Match.feed.title }),
  ).toBeVisible();
  await expect(
    page.getByTestId("match-card-m-q1-tonight").getByText("Nhà thi đấu Quận 1"),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
});

test("match card venue text is visible and styled", async ({ page }) => {
  await page.goto("/");
  const venue = page
    .getByTestId("match-card-m-q1-tonight")
    .getByText("Nhà thi đấu Quận 1");
  await expect(venue).toBeVisible();
  await expect(venue).toHaveClass(/mantine-Text-root/);
});
