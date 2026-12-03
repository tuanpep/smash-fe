import { DEFAULT_THEME, mergeMantineTheme } from "@mantine/core";
import { expect, test } from "vitest";

import { levelBadge, levelOrder, semanticText } from "@/lib/theme/smash-tokens";
import {
  ANTD_COLOR_PRIMARY_TEXT,
  ANTD_PRIMARY_SHADE,
  antdPaletteRoles,
  antdScalars,
  paletteTextColor,
} from "@/lib/theme/antd-tokens";
import { cssVariablesResolver, theme } from "@/theme";

test("levelBadge tokens match design spec", () => {
  expect(levelBadge).toEqual({
    newbie: { color: "gray", bg: "#f7f8fa", fg: "#2e3338", border: "#c9cdd4" },
    y: { color: "cyan", bg: "#e8fffb", fg: "#014850", border: "#89e9e0" },
    tby: { color: "green", bg: "#e8ffea", fg: "#005a1a", border: "#7be188" },
    tbMinus: { color: "lime", bg: "#fcffe8", fg: "#2d4902", border: "#c9e968" },
    tb: { color: "yellow", bg: "#fffce8", fg: "#5a3802", border: "#fadc6d" },
    tbPlus: {
      color: "orange",
      bg: "#fff7e8",
      fg: "#803200",
      border: "#ffb65d",
    },
    k: { color: "orange", bg: "#fff3e8", fg: "#7a240c", border: "#faac7b" },
    kPlus: {
      color: "pink",
      bg: "#ffe8f1",
      fg: "#7a0a4e",
      border: "#fb9dc7",
    },
    pro: { color: "violet", bg: "#f5e8ff", fg: "#5522a0", border: "#c396ed" },
  });
});

test("levelOrder tokens match design spec", () => {
  expect(levelOrder).toEqual([
    "newbie",
    "y",
    "tby",
    "tbMinus",
    "tb",
    "tbPlus",
    "k",
    "kPlus",
    "pro",
  ]);
});

test("semanticText tokens match design spec", () => {
  expect(semanticText).toEqual({
    error: "#cb272d",
    success: "#008026",
    warning: "#a64500",
    dimmed: "#6b7785",
  });
});

test("primary text color meets light-surface contrast", () => {
  expect(antdPaletteRoles.blue.text).toBe(6);
  expect(paletteTextColor("blue")).toBe(ANTD_COLOR_PRIMARY_TEXT);
  expect(antdScalars.colorLink).toBe(ANTD_COLOR_PRIMARY_TEXT);
});

test("theme merges Ant Design skin with Smash product tokens", () => {
  const resolved = mergeMantineTheme(DEFAULT_THEME, theme);

  expect(resolved.primaryColor).toBe("blue");
  expect(resolved.primaryShade).toBe(ANTD_PRIMARY_SHADE);
  expect(resolved.defaultRadius).toBe("md");
  expect(resolved.respectReducedMotion).toBe(true);
  expect(resolved.other.levelOrder).toEqual(levelOrder);
  expect(resolved.other.touchTarget).toBe(44);
  expect(resolved.other.controlHeightTouch).toBe(48);
  expect(resolved.fontSizes?.sm).toBe(`${antdScalars.fontSize}px`);
  expect(resolved.spacing?.md).toBe(`${antdScalars.padding}px`);
  expect(theme.components?.Button?.defaultProps?.size).toBe("sm");
  expect(theme.components?.Input?.defaultProps?.size).toBe("sm");
});

test("smash CSS variables resolve on Ant Design tokens", async () => {
  const { cssVariablesResolver: resolver } = await import("@/theme");
  const resolvedTheme = mergeMantineTheme(DEFAULT_THEME, theme);
  const resolved = resolver(resolvedTheme);

  expect(resolved.variables["--smash-control-height-touch"]).toBe(
    `${antdScalars.controlHeightLG + 8}px`,
  );
  expect(resolved.variables["--smash-touch-target"]).toBe("44px");
  expect(resolved.variables["--smash-radius-control"]).toBe(
    `${antdScalars.borderRadius}px`,
  );
  expect(resolved.variables["--smash-radius-card"]).toBe(
    `${antdScalars.borderRadiusLG}px`,
  );
  expect(resolved.variables["--antd-control-height"]).toBe(
    `${antdScalars.controlHeight}px`,
  );
  expect(resolved.light["--smash-focus-ring"]).toBe(
    `2px solid var(--mantine-color-blue-${ANTD_PRIMARY_SHADE})`,
  );
  expect(resolved.light["--smash-level-newbie-bg"]).toBe(levelBadge.newbie.bg);
  expect(resolved.light["--mantine-color-dimmed"]).toBe(semanticText.dimmed);
  expect(resolved.light["--mantine-color-error"]).toBe(semanticText.error);
});

test("cssVariablesResolver is exported", () => {
  expect(typeof cssVariablesResolver).toBe("function");
});
