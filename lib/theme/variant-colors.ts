import {
  defaultVariantColorsResolver,
  getContrastColor,
  parseThemeColor,
  rem,
  type MantineTheme,
  type VariantColorsResolver,
} from "@mantine/core";

import {
  antdPaletteRoles,
  antdScalars,
  isAntdPaletteName,
  paletteTextColor,
  type AntdPaletteName,
  type AntdScalars,
} from "./antd-tokens";

const transparentBorder = `${rem(1)} solid transparent`;

export const readAntdScalars = (theme: {
  other?: { antd?: AntdScalars };
}): AntdScalars => theme.other?.antd ?? antdScalars;

/** Light-scheme variables consumed by Mantine's default variant resolver. */
export const antdColorSchemeVariables = (theme: MantineTheme) => {
  const scalars = readAntdScalars(theme);
  const variables: Record<string, string> = {
    "--mantine-color-error": scalars.colorError,
    "--mantine-color-success": scalars.colorSuccess,
  };

  for (const name of Object.keys(antdPaletteRoles) as AntdPaletteName[]) {
    const palette = theme.colors[name];
    const role = antdPaletteRoles[name];
    if (!palette) {
      continue;
    }
    variables[`--mantine-color-${name}-filled`] = palette[role.filled] ?? "";
    variables[`--mantine-color-${name}-filled-hover`] =
      palette[role.filled - 1] ?? "";
    variables[`--mantine-color-${name}-light`] = palette[0] ?? "";
    variables[`--mantine-color-${name}-light-hover`] = palette[1] ?? "";
    variables[`--mantine-color-${name}-light-color`] = paletteTextColor(
      name,
      scalars,
    );
    variables[`--mantine-color-${name}-outline`] = palette[role.filled] ?? "";
    variables[`--mantine-color-${name}-outline-hover`] = palette[0] ?? "";
  }

  return variables;
};

/**
 * Filled, light, outline, and subtle colors follow Ant's palette steps.
 * Other variants stay on Mantine's resolver.
 */
export const antdVariantColorResolver: VariantColorsResolver = (input) => {
  const parsed = parseThemeColor({
    color: input.color || input.theme.primaryColor,
    theme: input.theme,
  });

  if (
    !parsed.isThemeColor ||
    parsed.shade !== undefined ||
    !isAntdPaletteName(parsed.color)
  ) {
    return defaultVariantColorsResolver(input);
  }

  const palette = input.theme.colors[parsed.color];
  const role = antdPaletteRoles[parsed.color];
  const filled = palette?.[role.filled];
  const hover = palette?.[role.filled - 1];
  const surface = palette?.[0];
  const surfaceHover = palette?.[1];
  if (!filled || !hover || !surface || !surfaceHover) {
    return defaultVariantColorsResolver(input);
  }

  const text = paletteTextColor(parsed.color, readAntdScalars(input.theme));
  const filledText = getContrastColor({
    color: filled,
    theme: input.theme,
    autoContrast: input.autoContrast,
  });

  if (input.variant === "filled") {
    return {
      background: filled,
      hover,
      color: filledText,
      border: transparentBorder,
    };
  }

  if (input.variant === "light") {
    return {
      background: surface,
      hover: surfaceHover,
      color: text,
      border: transparentBorder,
    };
  }

  if (input.variant === "outline") {
    return {
      background: "transparent",
      hover: surface,
      color: filled,
      border: `${rem(1)} solid ${filled}`,
    };
  }

  if (input.variant === "subtle") {
    return {
      background: "transparent",
      hover: surfaceHover,
      color: text,
      border: transparentBorder,
    };
  }

  if (input.variant === "transparent") {
    return {
      background: "transparent",
      hover: "transparent",
      color: text,
      border: transparentBorder,
    };
  }

  return defaultVariantColorsResolver(input);
};
