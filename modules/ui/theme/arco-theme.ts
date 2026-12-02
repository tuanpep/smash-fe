import {
  createTheme,
  defaultVariantColorsResolver,
  rem,
  type CSSVariablesResolver,
  type VariantColorsResolver,
} from "@mantine/core";

import { arcoComponents } from "./arco-components";
import {
  ARCO_ACTIVE_SHADE,
  ARCO_HOVER_SHADE,
  ARCO_SHADE,
  arcoDarkColors,
  arcoLightColors,
  type ArcoColor,
} from "./arco-palette";

const fontFamily =
  'Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "noto sans", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif';

const variantColorResolver: VariantColorsResolver = (input) => {
  if (input.variant === "dashed") {
    return {
      background: "var(--arco-fill-2)",
      hover: "var(--arco-fill-3)",
      color: "var(--arco-text-2)",
      border: "1px dashed var(--arco-border)",
    };
  }

  if (input.variant === "outline") {
    return {
      ...defaultVariantColorsResolver(input),
      hover: "transparent",
    };
  }

  const resolved = defaultVariantColorsResolver(input);
  const color = input.color ?? input.theme.primaryColor;

  if (input.variant === "filled" && Object.hasOwn(arcoLightColors, color)) {
    return {
      ...resolved,
      color: input.autoContrast === false ? resolved.color : "#fff",
    };
  }

  return resolved;
};

const sizeVariables = Object.fromEntries([
  ["--arco-size-none", "0"],
  ...Array.from({ length: 50 }, (_, index) => [
    `--arco-size-${index + 1}`,
    `${(index + 1) * 4}px`,
  ]),
  ["--arco-size-mini", "var(--arco-size-6)"],
  ["--arco-size-small", "var(--arco-size-7)"],
  ["--arco-size-default", "var(--arco-size-8)"],
  ["--arco-size-large", "var(--arco-size-9)"],
]);

const spacingScale = [
  0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 36, 40, 48, 56, 60, 64, 72, 80, 84, 96,
  100, 120,
];

const spacingVariables = Object.fromEntries(
  spacingScale.map((value, index) => [
    index === 0 ? "--arco-spacing-none" : `--arco-spacing-${index}`,
    `${value}px`,
  ]),
);

const shadowVariables = {
  "--arco-shadow-none": "none",
  "--arco-shadow-special": "0 0 1px rgb(0 0 0 / 30%)",
  "--arco-shadow-1-center": "0 0 5px rgb(0 0 0 / 10%)",
  "--arco-shadow-1-up": "0 -2px 5px rgb(0 0 0 / 10%)",
  "--arco-shadow-1-down": "0 2px 5px rgb(0 0 0 / 10%)",
  "--arco-shadow-1-left": "-2px 0 5px rgb(0 0 0 / 10%)",
  "--arco-shadow-1-right": "2px 0 5px rgb(0 0 0 / 10%)",
  "--arco-shadow-2-center": "0 0 10px rgb(0 0 0 / 10%)",
  "--arco-shadow-2-up": "0 -4px 10px rgb(0 0 0 / 10%)",
  "--arco-shadow-2-down": "0 4px 10px rgb(0 0 0 / 10%)",
  "--arco-shadow-2-left": "-4px 0 10px rgb(0 0 0 / 10%)",
  "--arco-shadow-2-right": "4px 0 10px rgb(0 0 0 / 10%)",
  "--arco-shadow-3-center": "0 0 20px rgb(0 0 0 / 10%)",
  "--arco-shadow-3-up": "0 -8px 20px rgb(0 0 0 / 10%)",
  "--arco-shadow-3-down": "0 8px 20px rgb(0 0 0 / 10%)",
  "--arco-shadow-3-left": "-8px 0 20px rgb(0 0 0 / 10%)",
  "--arco-shadow-3-right": "8px 0 20px rgb(0 0 0 / 10%)",
};

const staticVariables = {
  ...sizeVariables,
  ...spacingVariables,
  ...shadowVariables,
  "--arco-radius-none": "0",
  "--arco-radius-small": "2px",
  "--arco-radius-medium": "4px",
  "--arco-radius-large": "8px",
  "--arco-radius-circle": "50%",
  "--arco-border-none": "0",
  "--arco-border-width-1": "1px",
  "--arco-border-width-2": "2px",
  "--arco-border-width-3": "3px",
  "--arco-font-size-body-1": "12px",
  "--arco-font-size-body-2": "13px",
  "--arco-font-size-body-3": "14px",
  "--arco-font-size-caption": "12px",
  "--arco-font-size-title-1": "16px",
  "--arco-font-size-title-2": "20px",
  "--arco-font-size-title-3": "24px",
  "--arco-font-size-display-1": "36px",
  "--arco-font-size-display-2": "48px",
  "--arco-font-size-display-3": "56px",
  "--arco-font-weight-regular": "400",
  "--arco-font-weight-medium": "500",
  "--arco-line-height": "1.5715",
  "--arco-ease-linear": "cubic-bezier(0, 0, 1, 1)",
  "--arco-ease-standard": "cubic-bezier(0.34, 0.69, 0.1, 1)",
  "--arco-duration-1": "0.1s",
  "--arco-duration-2": "0.2s",
  "--arco-duration-3": "0.3s",
};

export const arcoTheme = createTheme({
  colors: {
    ...arcoLightColors,
    dark: [
      "#f6f6f6",
      "#dfdfdf",
      "#ababac",
      "#929293",
      "#5f5f60",
      "#373739",
      "#232324",
      "#17171a",
      "#101012",
      "#09090a",
    ],
  },
  primaryColor: "arcoblue",
  primaryShade: ARCO_SHADE,
  variantColorResolver,
  black: "#1d2129",
  white: "#ffffff",
  cursorType: "pointer",
  fontFamily,
  fontFamilyMonospace: "Consolas, Menlo, monospace",
  fontSizes: {
    xs: rem(12),
    sm: rem(13),
    md: rem(14),
    lg: rem(16),
    xl: rem(20),
  },
  lineHeights: {
    xs: "1.5715",
    sm: "1.5715",
    md: "1.5715",
    lg: "1.5",
    xl: "1.4",
  },
  headings: {
    fontFamily,
    fontWeight: "500",
    sizes: {
      h1: { fontSize: rem(36), lineHeight: "1.23" },
      h2: { fontSize: rem(32), lineHeight: "1.25" },
      h3: { fontSize: rem(28), lineHeight: "1.29" },
      h4: { fontSize: rem(24), lineHeight: "1.33" },
      h5: { fontSize: rem(20), lineHeight: "1.4" },
      h6: { fontSize: rem(16), lineHeight: "1.5" },
    },
  },
  spacing: { xs: rem(8), sm: rem(12), md: rem(16), lg: rem(24), xl: rem(32) },
  radius: { xs: rem(2), sm: rem(4), md: rem(8), lg: rem(8), xl: rem(8) },
  defaultRadius: "xs",
  shadows: {
    xs: "var(--arco-shadow-special)",
    sm: "var(--arco-shadow-1-down)",
    md: "var(--arco-shadow-2-down)",
    lg: "var(--arco-shadow-3-down)",
    xl: "var(--arco-shadow-3-center)",
  },
  components: arcoComponents,
});

function tone(name: string, index: number) {
  return `var(--mantine-color-${name}-${index})`;
}

function paletteVariables(dark: boolean) {
  const source = dark ? arcoDarkColors : arcoLightColors;

  return Object.fromEntries(
    Object.entries(source).flatMap(([name, shades]) => {
      const regular = tone(name, ARCO_SHADE);
      const hover = tone(name, ARCO_HOVER_SHADE);
      const active = tone(name, ARCO_ACTIVE_SHADE);
      const ink =
        name === "gray"
          ? dark
            ? "var(--arco-text-2)"
            : tone(name, 7)
          : regular;

      return [
        ...shades.map((shade, index) => [
          `--mantine-color-${name}-${index}`,
          shade,
        ]),
        [`--mantine-color-${name}-filled`, regular],
        [`--mantine-color-${name}-filled-hover`, hover],
        [`--mantine-color-${name}-filled-active`, active],
        [
          `--mantine-color-${name}-light`,
          dark
            ? `color-mix(in srgb, ${regular} 20%, transparent)`
            : tone(name, 0),
        ],
        [
          `--mantine-color-${name}-light-hover`,
          dark
            ? `color-mix(in srgb, ${regular} 35%, transparent)`
            : tone(name, 1),
        ],
        [`--mantine-color-${name}-light-color`, ink],
        [`--mantine-color-${name}-text`, ink],
        [`--mantine-color-${name}-outline`, ink],
        [
          `--mantine-color-${name}-outline-hover`,
          `color-mix(in srgb, ${ink} 8%, transparent)`,
        ],
      ];
    }),
  );
}

// Chart series follows Arco color-data-1 … color-data-20.
const dataSteps: Array<[ArcoColor, number]> = [
  ["arcoblue", 4],
  ["arcoblue", 2],
  ["blue", 4],
  ["blue", 2],
  ["orange", 5],
  ["orange", 2],
  ["green", 3],
  ["green", 2],
  ["purple", 3],
  ["purple", 2],
  ["gold", 5],
  ["gold", 3],
  ["lime", 5],
  ["lime", 3],
  ["magenta", 3],
  ["magenta", 2],
  ["cyan", 5],
  ["cyan", 2],
  ["pinkpurple", 3],
  ["pinkpurple", 1],
];

function dataVariables() {
  return Object.fromEntries(
    dataSteps.map(([name, index], step) => [
      `--arco-data-${step + 1}`,
      tone(name, index),
    ]),
  );
}

const semanticVariables = {
  "--mantine-color-default": "var(--arco-fill-2)",
  "--mantine-color-default-hover": "var(--arco-fill-3)",
  "--mantine-color-default-border": "var(--arco-border)",
  "--mantine-color-default-color": "var(--arco-text-2)",
  "--mantine-color-disabled": "var(--arco-fill-2)",
  "--mantine-color-disabled-border": "var(--arco-border)",
  "--mantine-color-disabled-color": "var(--arco-text-4)",
  "--mantine-color-anchor": "var(--mantine-color-arcoblue-filled)",
  "--mantine-color-error": "var(--mantine-color-red-filled)",
  "--mantine-color-success": "var(--mantine-color-green-filled)",
  "--mantine-color-placeholder": "var(--arco-text-3)",
  "--mantine-primary-color-contrast": "#fff",
  "--arco-text-secondary": "var(--arco-text-2)",
  "--arco-success": "var(--mantine-color-green-filled)",
  "--arco-warning": "var(--mantine-color-orange-filled)",
  "--arco-danger": "var(--mantine-color-red-filled)",
  "--arco-link": "var(--mantine-color-arcoblue-filled)",
  "--arco-tooltip-text": "#fff",
};

export const arcoCssVariablesResolver: CSSVariablesResolver = () => ({
  variables: staticVariables,
  light: {
    ...semanticVariables,
    ...paletteVariables(false),
    ...dataVariables(),
    "--mantine-color-body": "var(--arco-bg-1)",
    "--mantine-color-text": "var(--arco-text-1)",
    "--mantine-color-dimmed": "var(--arco-text-3)",
    "--arco-text-1": "#1d2129",
    "--arco-text-2": "#4e5969",
    "--arco-text-3": "#86909c",
    "--arco-text-4": "#c9cdd4",
    "--arco-bg-1": "#fff",
    "--arco-bg-2": "#fff",
    "--arco-bg-3": "#fff",
    "--arco-bg-4": "#fff",
    "--arco-bg-5": "#fff",
    "--arco-bg-white": "#fff",
    "--arco-surface": "var(--arco-bg-2)",
    "--arco-popup": "var(--arco-bg-5)",
    "--arco-border-1": "var(--mantine-color-gray-1)",
    "--arco-border-2": "var(--mantine-color-gray-2)",
    "--arco-border-3": "var(--mantine-color-gray-3)",
    "--arco-border-4": "var(--mantine-color-gray-5)",
    "--arco-border": "var(--arco-border-2)",
    "--arco-fill-1": "var(--mantine-color-gray-0)",
    "--arco-fill-2": "var(--mantine-color-gray-1)",
    "--arco-fill-3": "var(--mantine-color-gray-2)",
    "--arco-fill-4": "var(--mantine-color-gray-3)",
    "--arco-mask": "rgb(29 33 41 / 60%)",
    "--arco-tooltip-bg": "#1d2129",
  },
  dark: {
    ...semanticVariables,
    ...paletteVariables(true),
    ...dataVariables(),
    "--mantine-color-body": "var(--arco-bg-1)",
    "--mantine-color-text": "var(--arco-text-1)",
    "--mantine-color-dimmed": "var(--arco-text-3)",
    "--arco-text-1": "rgb(255 255 255 / 90%)",
    "--arco-text-2": "rgb(255 255 255 / 70%)",
    "--arco-text-3": "rgb(255 255 255 / 50%)",
    "--arco-text-4": "rgb(255 255 255 / 30%)",
    "--arco-bg-1": "#17171a",
    "--arco-bg-2": "#232324",
    "--arco-bg-3": "#2a2a2b",
    "--arco-bg-4": "#313132",
    "--arco-bg-5": "#373739",
    "--arco-bg-white": "#f6f6f6",
    "--arco-surface": "var(--arco-bg-2)",
    "--arco-popup": "var(--arco-bg-5)",
    "--arco-border-1": "var(--mantine-color-gray-1)",
    "--arco-border-2": "var(--mantine-color-gray-2)",
    "--arco-border-3": "var(--mantine-color-gray-3)",
    "--arco-border-4": "var(--mantine-color-gray-5)",
    "--arco-border": "#333335",
    "--arco-fill-1": "rgb(255 255 255 / 4%)",
    "--arco-fill-2": "rgb(255 255 255 / 8%)",
    "--arco-fill-3": "rgb(255 255 255 / 12%)",
    "--arco-fill-4": "rgb(255 255 255 / 16%)",
    "--arco-mask": "rgb(23 23 26 / 60%)",
    "--arco-tooltip-bg": "var(--arco-popup)",
  },
});
