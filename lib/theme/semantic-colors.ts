import type { MantineColor, MantineTheme } from "@mantine/core";

import { isAntdPaletteName, paletteTextColor } from "./antd-tokens";

/**
 * On-surface semantic text (light background).
 * Indexes live on `antdPaletteRoles`. Gray uses `colorTextSecondary`.
 */
const SHADED_PALETTE = /^([a-z]+)\.(\d+)$/;

export const semanticTextHex = (
  color: MantineColor | string,
  theme?: MantineTheme,
): string | undefined => {
  const key = String(color);
  if (isAntdPaletteName(key)) {
    return paletteTextColor(key, theme?.other?.antd);
  }
  const shaded = SHADED_PALETTE.exec(key);
  if (shaded && theme) {
    const palette = shaded[1] ?? "";
    const index = Number(shaded[2]);
    return theme.colors[palette]?.[index];
  }
  if (key.startsWith("#")) {
    return key;
  }
  return undefined;
};

export const semanticTextStyle = (
  color: unknown,
  theme: MantineTheme,
): { root: { color: string } } | Record<string, never> => {
  if (typeof color !== "string") {
    return {};
  }
  const hex = semanticTextHex(color, theme);
  if (!hex) {
    return {};
  }
  return { root: { color: hex } };
};
