import { expect, test, type Page } from "@playwright/test";

import en from "../messages/en.json";
import vi from "../messages/vi.json";

async function useEnglish(page: Page) {
  await page.context().addCookies([
    {
      name: "DX_LOCALE",
      value: "en",
      domain: "localhost",
      path: "/",
    },
  ]);
}

async function fillPin(page: Page, code: string) {
  const first = page.getByTestId("code-input-pins").locator("input").first();
  await expect(first).toBeVisible();
  await first.click();
  await first.pressSequentially(code, { delay: 20 });
}

test.describe("auth UI screens 01 and 02", () => {
  test.beforeEach(async ({ page }) => {
    await useEnglish(page);
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test("welcome: email-required", async ({ page }) => {
    await page.goto("/auth");
    await expect(page.getByTestId("auth-email")).toBeFocused();
    await page.getByTestId("auth-send-code").click();
    await expect(page.getByText(en.Auth.welcome.emailRequired)).toBeVisible();
  });

  test("welcome: email-invalid", async ({ page }) => {
    await page.goto("/auth");
    await page.getByTestId("auth-email").fill("not-an-email");
    await page.getByTestId("auth-send-code").click();
    await expect(page.getByText(en.Auth.welcome.emailInvalid)).toBeVisible();
  });

  test("welcome: sending", async ({ page }) => {
    await page.goto("/auth");
    await page.getByTestId("auth-email").fill("ok@example.com");
    await page.getByTestId("auth-send-code").click();
    await expect(page.getByText(en.Auth.welcome.sending)).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/code\?email=ok%40example\.com/);
  });

  test("welcome: rate-limited", async ({ page }) => {
    await page.goto("/auth");
    await page.getByTestId("auth-email").fill("rate@example.com");
    await page.getByTestId("auth-send-code").click();
    await expect(page.getByText(/Too many code requests/)).toBeVisible();
  });

  test("welcome: network-error", async ({ page }) => {
    await page.goto("/auth");
    await page.getByTestId("auth-email").fill("network@example.com");
    await page.getByTestId("auth-send-code").click();
    await expect(page.getByText(en.Common.networkBody)).toBeVisible();
  });

  test("welcome: Google, Facebook, browse stay available", async ({ page }) => {
    await page.goto("/auth");
    await expect(page.getByTestId("auth-google")).toBeVisible();
    await expect(page.getByTestId("auth-facebook")).toBeVisible();
    await expect(page.getByTestId("auth-browse")).toBeVisible();
    await expect(page.getByTestId("auth-browse")).toHaveAttribute("href", "/");
  });

  test("code: PinInput autocomplete and inputmode", async ({ page }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=45");
    const inputs = page.getByTestId("code-input-pins").locator("input");
    await expect(inputs).toHaveCount(6);
    for (let i = 0; i < 6; i += 1) {
      await expect(inputs.nth(i)).toHaveAttribute(
        "autocomplete",
        "one-time-code",
      );
      await expect(inputs.nth(i)).toHaveAttribute("inputmode", "numeric");
    }
    const timer = page.getByRole("timer");
    await expect(timer).toHaveAttribute("aria-live", "off");
    await expect(timer).toContainText("45");
  });

  test("code: wrong clears cells and focuses first", async ({ page }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await fillPin(page, "111111");
    await expect(
      page.getByText(/Incorrect code\. 4 attempts left\./),
    ).toBeVisible();
    const inputs = page.getByTestId("code-input-pins").locator("input");
    for (let i = 0; i < 6; i += 1) {
      await expect(inputs.nth(i)).toHaveValue("");
    }
    await expect(inputs.first()).toBeFocused();
  });

  test("code: verifying then success", async ({ page }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await fillPin(page, "000000");
    await expect(page.getByText(en.Auth.code.verifying)).toBeVisible();
    await expect(page.getByText(en.Auth.code.verified)).toBeVisible();
  });

  test("code: expired keeps use different email, Google, Facebook", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await fillPin(page, "222222");
    await expect(page.getByText(en.Auth.code.expired)).toBeVisible();
    await expect(page.getByTestId("auth-use-other-email")).toBeVisible();
    await expect(page.getByTestId("auth-google")).toBeVisible();
    await expect(page.getByTestId("auth-facebook")).toBeVisible();
  });

  test("code: locked keeps recovery actions", async ({ page }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await fillPin(page, "333333");
    await expect(page.getByText(/Too many wrong attempts/)).toBeVisible();
    await expect(page.getByTestId("auth-use-other-email")).toBeVisible();
    await expect(page.getByTestId("auth-google")).toBeVisible();
    await expect(page.getByTestId("auth-facebook")).toBeVisible();
  });

  test("code: resend-limited keeps recovery; cooldown from API", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=resend-limit%40example.com&cooldown=0");
    await page.getByTestId("code-input-resend").click();
    await expect(page.getByText(/Too many codes sent/)).toBeVisible();
    await expect(page.getByTestId("auth-use-other-email")).toBeVisible();
    await expect(page.getByTestId("auth-google")).toBeVisible();
    await expect(page.getByTestId("auth-facebook")).toBeVisible();
  });

  test("code: resend cooldown comes from API (45s, not 30s)", async ({
    page,
  }) => {
    await page.goto("/auth/code?email=ok%40example.com&cooldown=0");
    await page.getByTestId("code-input-resend").click();
    await expect(page.getByRole("timer")).toContainText("45");
  });

  test("welcome defaults to Vietnamese copy", async ({ page }) => {
    await page.context().clearCookies();
    await page.context().addCookies([
      {
        name: "DX_LOCALE",
        value: "vi",
        domain: "localhost",
        path: "/",
      },
    ]);
    await page.goto("/auth");
    await expect(
      page.getByRole("heading", { name: vi.Auth.welcome.title }),
    ).toBeVisible();
  });
});
