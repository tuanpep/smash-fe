import { expect, test } from "@playwright/test";

import messages from "../messages/vi.json";

test("placeholder displays correctly", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: messages.Home.title }),
  ).toBeVisible();
  await expect(page.getByText(messages.Home.empty)).toBeVisible();
});

test("placeholder content is in Vietnamese by default", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: messages.Home.title });
  const text = page.getByText(messages.Home.empty);
  await expect(heading).toBeVisible();
  await expect(text).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
});

test("placeholder text is visible and styled", async ({ page }) => {
  await page.goto("/");
  const text = page.getByText(messages.Home.empty);
  await expect(text).toBeVisible();
  await expect(text).toHaveClass(/mantine-Text-root/);
});
