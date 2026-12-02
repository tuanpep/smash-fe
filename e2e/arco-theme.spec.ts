import { expect, test } from "@playwright/test";

import messages from "../messages/vi.json";

test("applies Arco theme with light color scheme", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");

  const html = page.locator("html");
  const body = page.locator("body");

  await expect(html).toHaveAttribute("data-mantine-color-scheme", "light");
  await expect(body).toHaveCSS("font-size", "14px");
});

test("placeholder heading uses correct Arco typography", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: messages.Home.title });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveAttribute("data-order", "1");
});

test("text visibility is correct", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: messages.Home.title });
  const text = page.getByText(messages.Home.empty);

  await expect(heading).toBeVisible();
  await expect(text).toBeVisible();
});
