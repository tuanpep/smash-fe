import { createTheme } from "@mantine/core";

import { ANTD_PRIMARY_SHADE, antdPalettes, antdScalars } from "./antd-tokens";
import { antdVariantColorResolver } from "./variant-colors";

/** Ant Design UI font stack. Weights in product chrome stay 400 and 600. */
const adminFontStack = `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`;

const { borderRadius, borderRadiusSM, borderRadiusLG, borderRadiusXS } =
  antdScalars;

/**
 * Palettes and spacing from Ant Design 6 default tokens.
 * Control heights are mapped to Mantine's component-local variables in `antd.css`.
 */
export const themeTokens = createTheme({
  primaryColor: "blue",
  primaryShade: ANTD_PRIMARY_SHADE,
  defaultRadius: "md",
  autoContrast: true,
  focusRing: "auto",
  cursorType: "pointer",
  respectReducedMotion: true,
  variantColorResolver: antdVariantColorResolver,
  fontFamily: adminFontStack,
  fontFamilyMonospace:
    '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace',
  fontSizes: {
    xs: `${antdScalars.fontSizeSM}px`,
    sm: `${antdScalars.fontSize}px`,
    md: `${antdScalars.fontSizeLG}px`,
    lg: `${antdScalars.fontSizeXL}px`,
    xl: `${antdScalars.fontSizeHeading3}px`,
  },
  lineHeights: {
    xs: String((antdScalars.fontSizeSM + 8) / antdScalars.fontSizeSM),
    sm: String(antdScalars.lineHeight),
    md: String((antdScalars.fontSizeLG + 8) / antdScalars.fontSizeLG),
    lg: String((antdScalars.fontSizeXL + 8) / antdScalars.fontSizeXL),
    xl: String(
      (antdScalars.fontSizeHeading3 + 8) / antdScalars.fontSizeHeading3,
    ),
  },
  radius: {
    xs: `${borderRadiusXS}px`,
    sm: `${borderRadiusSM}px`,
    md: `${borderRadius}px`,
    lg: `${borderRadiusLG}px`,
    xl: "12px",
  },
  headings: {
    fontFamily: adminFontStack,
    fontWeight: "600",
    sizes: {
      h1: { fontSize: "1.5rem", lineHeight: "1.3" },
      h2: { fontSize: "1.125rem", lineHeight: "1.35" },
      h3: { fontSize: "1rem", lineHeight: "1.4" },
      h4: { fontSize: "0.875rem", lineHeight: "1.45" },
      h5: { fontSize: "0.875rem", lineHeight: "1.45" },
      h6: { fontSize: "0.75rem", lineHeight: "1.4" },
    },
  },
  colors: {
    blue: [...antdPalettes.blue],
    cyan: [...antdPalettes.cyan],
    grape: [...antdPalettes.grape],
    gray: [...antdPalettes.gray],
    green: [...antdPalettes.green],
    indigo: [...antdPalettes.indigo],
    lime: [...antdPalettes.lime],
    orange: [...antdPalettes.orange],
    pink: [...antdPalettes.pink],
    red: [...antdPalettes.red],
    teal: [...antdPalettes.teal],
    violet: [...antdPalettes.violet],
    yellow: [...antdPalettes.yellow],
  },
  shadows: {
    xs: antdScalars.boxShadowTertiary,
    sm: antdScalars.boxShadowTertiary,
    md: antdScalars.boxShadowSecondary,
    lg: antdScalars.boxShadowSecondary,
    xl: antdScalars.boxShadowCard,
  },
  other: {
    antd: antdScalars,
  },
  spacing: {
    xs: `${antdScalars.paddingXS}px`,
    sm: `${antdScalars.paddingSM}px`,
    md: `${antdScalars.padding}px`,
    lg: `${antdScalars.paddingLG}px`,
    xl: "32px",
  },
});
