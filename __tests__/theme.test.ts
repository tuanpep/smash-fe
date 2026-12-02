import type { MantineTheme } from "@mantine/core";
import { expect, test } from "vitest";
import {
  levelBadge,
  levelOrder,
  semanticText,
} from "@/modules/ui/theme/smash-tokens";
import { arcoTheme } from "@/modules/ui/theme/arco-theme";
import {
  ARCO_ACTIVE_SHADE,
  ARCO_HOVER_SHADE,
  arcoLightColors,
} from "@/modules/ui/theme/arco-palette";

function relativeLuminance(hex: string) {
  const channels = hex
    .replace("#", "")
    .match(/.{2}/g)!
    .map((part) => {
      const value = Number.parseInt(part, 16) / 255;
      return value <= 0.03928
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrastRatio(foreground: string, background: string) {
  const lighter = Math.max(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  const darker = Math.min(
    relativeLuminance(foreground),
    relativeLuminance(background),
  );
  return (lighter + 0.05) / (darker + 0.05);
}

test("levelBadge tokens match design spec", () => {
  expect(levelBadge).toEqual({
    newbie: { color: "gray", bg: "#f7f8fa", fg: "#2e3338", border: "#c9cdd4" },
    y: { color: "cyan", bg: "#e8fffb", fg: "#014850", border: "#89e9e0" },
    tby: { color: "green", bg: "#e8ffea", fg: "#005a1a", border: "#7be188" },
    tbMinus: { color: "lime", bg: "#fcffe8", fg: "#2d4902", border: "#c9e968" },
    tb: { color: "gold", bg: "#fffce8", fg: "#5a3802", border: "#fadc6d" },
    tbPlus: {
      color: "orange",
      bg: "#fff7e8",
      fg: "#803200",
      border: "#ffb65d",
    },
    k: { color: "orangered", bg: "#fff3e8", fg: "#7a240c", border: "#faac7b" },
    kPlus: {
      color: "magenta",
      bg: "#ffe8f1",
      fg: "#7a0a4e",
      border: "#fb9dc7",
    },
    pro: { color: "purple", bg: "#f5e8ff", fg: "#5522a0", border: "#c396ed" },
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

test("theme overrides include Phase 1 tokens", () => {
  expect(arcoTheme.respectReducedMotion).toBe(true);
  expect(arcoTheme.defaultRadius).toBe("sm");
  expect(arcoTheme.radius?.xs).toContain("0.125rem");
  expect(arcoTheme.radius?.sm).toContain("0.25rem");
  expect(arcoTheme.radius?.md).toContain("0.5rem");
  expect(arcoTheme.radius?.lg).toContain("0.5rem");
  expect(arcoTheme.radius?.xl).toContain("0.5rem");
  expect(arcoTheme.headings?.sizes?.h4?.fontSize).toContain("1.5rem");
  expect(arcoTheme.headings?.sizes?.h4?.lineHeight).toBe("1.42");
  expect(arcoTheme.headings?.sizes?.h4?.fontWeight).toBe("500");
  expect(arcoTheme.headings?.sizes?.h5?.fontSize).toContain("1.25rem");
  expect(arcoTheme.headings?.sizes?.h5?.lineHeight).toBe("1.4");
  expect(arcoTheme.headings?.sizes?.h5?.fontWeight).toBe("500");
  expect(arcoTheme.headings?.sizes?.h6?.fontSize).toContain("1rem");
  expect(arcoTheme.headings?.sizes?.h6?.lineHeight).toBe("1.5");
  expect(arcoTheme.headings?.sizes?.h6?.fontWeight).toBe("500");
});

test("theme.other includes all required tokens", () => {
  expect(arcoTheme.other).toBeDefined();
  expect(arcoTheme.other?.levelBadge).toEqual(levelBadge);
  expect(arcoTheme.other?.levelOrder).toEqual(levelOrder);
  expect(arcoTheme.other?.semanticText).toEqual(semanticText);
  expect(arcoTheme.other?.touchTarget).toBe(44);
  expect(arcoTheme.other?.controlHeightTouch).toBe(48);
  expect(arcoTheme.other?.otpLength).toBe(6);
  expect(arcoTheme.other?.otpResendCooldownSeconds).toBe(60);
  expect(arcoTheme.other?.otpMaxWrongAttempts).toBe(5);
  expect(arcoTheme.other?.levelReAskMax).toBe(3);
  expect(arcoTheme.other?.completenessCardHideDays).toBe(14);
  expect(arcoTheme.other?.hostEmailVisibleDays).toBe(7);
  expect(arcoTheme.other?.guestHoldMinutes).toBe(10);
  expect(arcoTheme.other?.guestHoldAnnounceAtSeconds).toEqual([
    300, 120, 60, 30,
  ]);
  expect(arcoTheme.other?.guestCodeMaxAttempts).toBe(5);
  expect(arcoTheme.other?.lateCancelCutoffMinutes).toBe(120);
  expect(arcoTheme.other?.defaultNamePrefix).toBe("Player");
  expect(arcoTheme.other?.defaultNameSuffixLength).toBe(4);
  expect(arcoTheme.other?.sheetMaxHeight).toBe("92dvh");
});

test("smashCssVariablesResolver includes smash-specific tokens", async () => {
  const { smashCssVariablesResolver } =
    await import("@/modules/ui/theme/arco-theme");
  const resolved = smashCssVariablesResolver(arcoTheme as MantineTheme);

  expect(resolved.variables).toBeDefined();
  expect(resolved.variables["--smash-control-height-touch"]).toBe("48px");
  expect(resolved.variables["--smash-touch-target"]).toBe("44px");
  expect(resolved.variables["--smash-radius-control"]).toBe("4px");
  expect(resolved.variables["--smash-radius-card"]).toBe("8px");
  expect(resolved.variables["--smash-sheet-radius"]).toBe("8px 8px 0 0");
  expect(resolved.variables["--smash-input-font-size-touch"]).toBe("16px");

  expect(resolved.light).toBeDefined();
  expect(resolved.light["--smash-input-border"]).toBe(
    "var(--mantine-color-gray-5)",
  );
  expect(resolved.light["--smash-primary-hover"]).toBe(
    `var(--mantine-color-arcoblue-${ARCO_HOVER_SHADE})`,
  );
  expect(resolved.light["--smash-primary-active"]).toBe(
    `var(--mantine-color-arcoblue-${ARCO_ACTIVE_SHADE})`,
  );
  expect(resolved.light["--smash-focus-ring"]).toBe(
    "2px solid var(--mantine-color-arcoblue-5)",
  );
  expect(resolved.light["--smash-level-newbie-bg"]).toBe(levelBadge.newbie.bg);
  expect(resolved.light["--smash-level-newbie-fg"]).toBe(levelBadge.newbie.fg);
  expect(resolved.light["--smash-level-newbie-bd"]).toBe(
    levelBadge.newbie.border,
  );
});

test("primary hover and active shades differ and meet WCAG AA contrast on white", () => {
  expect(ARCO_HOVER_SHADE).not.toBe(ARCO_ACTIVE_SHADE);

  const hover = arcoLightColors.arcoblue[ARCO_HOVER_SHADE];
  const active = arcoLightColors.arcoblue[ARCO_ACTIVE_SHADE];

  expect(hover).not.toBe(active);
  expect(contrastRatio("#ffffff", hover)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio("#ffffff", active)).toBeGreaterThanOrEqual(4.5);
});

test("Arco color palette includes all required colors", () => {
  expect(arcoLightColors.arcoblue).toBeDefined();
  expect(arcoLightColors.red).toBeDefined();
  expect(arcoLightColors.orange).toBeDefined();
  expect(arcoLightColors.gold).toBeDefined();
  expect(arcoLightColors.lime).toBeDefined();
  expect(arcoLightColors.green).toBeDefined();
  expect(arcoLightColors.cyan).toBeDefined();
  expect(arcoLightColors.blue).toBeDefined();
  expect(arcoLightColors.purple).toBeDefined();
  expect(arcoLightColors.magenta).toBeDefined();
  expect(arcoLightColors.gray).toBeDefined();
});

test("Arco theme applies correct component defaults", () => {
  expect(arcoTheme.components?.Button?.defaultProps?.size).toBe("md");
  expect(arcoTheme.components?.Input?.defaultProps?.size).toBe("md");
  expect(arcoTheme.components?.Checkbox?.defaultProps?.radius).toBe("xs");
});
