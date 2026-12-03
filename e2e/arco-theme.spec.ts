import { expect, test } from "@playwright/test";

import messages from "../messages/vi.json";
import { openAppSettings } from "./helpers/settings";

test("applies Ant theme and switches schemes with the keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");

  const html = page.locator("html");
  const body = page.locator("body");

  await openAppSettings(page);

  const language = page.getByRole("combobox", { name: messages.App.language });
  const toggle = page.getByRole("button", { name: messages.App.darkTheme });

  await expect(html).toHaveAttribute("data-mantine-color-scheme", "light");
  await expect(body).toHaveCSS("font-size", "14px");
  await expect(language).toBeEnabled();
  await expect(language).toHaveCSS("height", "24px");
  await expect(language).toHaveCSS("background-color", "rgb(255, 255, 255)");

  await language.focus();
  await expect(language).toHaveCSS("border-top-color", "rgb(22, 119, 255)");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");

  await expect(html).toHaveAttribute("data-mantine-color-scheme", "dark");
  await expect(body).toHaveCSS("background-color", "rgb(23, 23, 26)");
  await expect(
    page.getByRole("button", { name: messages.App.lightTheme }),
  ).toBeFocused();

  await page.reload();
  await expect(html).toHaveAttribute("data-mantine-color-scheme", "dark");
});

test("match feed heading uses correct typography", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", {
    name: messages.Match.feed.title,
  });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveAttribute("data-order", "1");
});

test("match feed text visibility is correct", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", {
    name: messages.Match.feed.title,
  });
  const venue = page
    .getByTestId("match-card-m-q1-tonight")
    .getByText("Nhà thi đấu Quận 1");

  await expect(heading).toBeVisible();
  await expect(venue).toBeVisible();
});
