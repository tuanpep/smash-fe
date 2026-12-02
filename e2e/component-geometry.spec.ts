import { expect, test, type Locator } from "@playwright/test";

import messages from "../messages/vi.json";

const labels = messages.Release;

async function centerY(locator: Locator) {
  return locator.evaluate((element) => {
    const { y, height } = element.getBoundingClientRect();
    return y + height / 2;
  });
}

async function expectAligned(a: Locator, b: Locator) {
  await expect
    .poll(async () => Math.abs((await centerY(a)) - (await centerY(b))))
    .toBeLessThanOrEqual(0.5);
}

for (const component of ["Checkbox", "Radio"] as const) {
  test(`${component} marks align with labels, including described choices`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    const preview = page.getByRole("group", {
      name: component === "Checkbox" ? labels.checks : labels.channel,
    });
    const selected =
      component === "Checkbox" ? labels.notesReviewed : labels.stable;
    const described = component === "Checkbox" ? labels.notify : labels.canary;
    const unavailable =
      component === "Checkbox" ? labels.rollback : labels.internal;
    const role = component === "Checkbox" ? "checkbox" : "radio";
    const control = preview.getByRole(role, { name: selected });
    const describedControl = preview.getByRole(role, { name: described });
    const disabled = preview.getByRole(role, { name: unavailable });
    const describedLabel = preview
      .locator(`.mantine-${component}-label`)
      .nth(1);
    await expect(control).toHaveCSS("width", "14px");
    await expect(control).toHaveCSS("height", "14px");
    await expect(control).toHaveCSS(
      "border-top-left-radius",
      component === "Checkbox" ? "2px" : "14px",
    );
    await expectAligned(control, preview.getByText(selected, { exact: true }));
    await expectAligned(
      control,
      preview.locator(`.mantine-${component}-icon`).first(),
    );
    await expectAligned(describedControl, describedLabel);
    await expectAligned(
      disabled,
      preview.getByText(unavailable, { exact: true }),
    );
    await expect(disabled).toBeDisabled();
    await describedControl.press("Space");
    await expect(describedControl).toBeChecked();
  });
}

test("switch thumb, track, and label share a center line", async ({ page }) => {
  await page.goto("/");
  const preview = page.locator(".mantine-Switch-root", {
    hasText: labels.hold,
  });
  const track = preview.locator(".mantine-Switch-track");
  const thumb = preview.locator(".mantine-Switch-thumb");
  await expectAligned(track, preview.getByText(labels.hold, { exact: true }));
  await expectAligned(track, thumb);
});

test("avatars are circular at different sizes and still accept custom corners", async ({
  page,
}) => {
  await page.goto("/");
  const avatars = page
    .getByRole("group", { name: labels.owners })
    .locator(".mantine-Avatar-root");
  for (const [index, size] of [
    [0, 40],
    [1, 56],
  ] as const) {
    const avatar = avatars.nth(index);
    await expect(avatar).toHaveCSS("width", `${size}px`);
    await expect(avatar).toHaveCSS("height", `${size}px`);
    await expect(avatar).toHaveCSS("border-radius", "50%");
    await expect(avatar.locator(".mantine-Avatar-placeholder")).toHaveCSS(
      "border-radius",
      "50%",
    );
  }
  await expect(avatars.nth(2)).toHaveCSS("border-radius", "4px");
});

test("indicator dot is anchored to the avatar, not the preview card", async ({
  page,
}) => {
  await page.goto("/");
  const preview = page.getByRole("group", { name: labels.presence });
  const avatar = preview.locator(".mantine-Avatar-root");
  const dot = preview.locator(".mantine-Indicator-indicator");
  await expect
    .poll(async () => {
      const avatarRight = await avatar.evaluate(
        (element) => element.getBoundingClientRect().right,
      );
      const dotCenter = await dot.evaluate((element) => {
        const { x, width } = element.getBoundingClientRect();
        return x + width / 2;
      });
      return Math.abs(avatarRight - dotCenter);
    })
    .toBeLessThanOrEqual(0.5);
});
