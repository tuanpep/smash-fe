/**
 * Ant Design 6.7.1 default light tokens from `theme.getDesignToken()`
 * and `@ant-design/colors` presets. Preset seeds sit at palette index 5.
 * `colorError` is the red preset at index 4 (`#ff4d4f`); the red seed at
 * index 5 stays `#f5222d`.
 */

/** Default `colorPrimary` / `colorInfo` fills and borders. */
export const ANTD_COLOR_PRIMARY = "#1677ff";

/** Primary text on white and blue-1 surfaces (WCAG AA). */
export const ANTD_COLOR_PRIMARY_TEXT = "#0958d9";

/** Default `colorSuccess`. */
export const ANTD_COLOR_SUCCESS = "#52c41a";

/** Default `colorError`. Red preset index 4, not the dust-red seed. */
export const ANTD_COLOR_ERROR = "#ff4d4f";

/** Ant `generate()` places a preset seed at palette index 5. */
export const ANTD_PRIMARY_SHADE = 5;

const normalizeShadow = (value: string) =>
  value.replace(/\s+/g, " ").replace(/,\s+/g, ", ").trim();

const textTertiary = "rgba(0, 0, 0, 0.45)";

export const antdScalars = {
  colorPrimary: ANTD_COLOR_PRIMARY,
  colorLink: ANTD_COLOR_PRIMARY_TEXT,
  colorText: "rgba(0, 0, 0, 0.88)",
  colorTextSecondary: "rgba(0, 0, 0, 0.65)",
  colorTextTertiary: textTertiary,
  colorTextDescription: textTertiary,
  colorTextPlaceholder: "rgba(0, 0, 0, 0.25)",
  colorBorder: "#d9d9d9",
  colorBorderSecondary: "#f0f0f0",
  /** Ant `colorBgLayout`. Kept for inset fills; the page itself uses `colorBgContainer`. */
  colorBgLayout: "#f5f5f5",
  /** Recessed control fill, such as the segmented track. */
  colorBgInset: "#f5f5f5",
  /** Page, header, sidebar, and cards. One surface so the shell stays consistent. */
  colorBgContainer: "#ffffff",
  /** Elevated floaters (dropdown, menu, modal). */
  colorBgElevated: "#ffffff",
  colorFillSecondary: "rgba(0, 0, 0, 0.06)",
  /** Table header and collapse header (`colorFillAlter`). */
  colorFillAlter: "rgba(0, 0, 0, 0.02)",
  /**
   * `colorFillAlter` composited on `colorBgContainer`.
   * Ant table header and row hover use this solid (`colorFillAlterSolid`).
   */
  colorFillAlterSolid: "#fafafa",
  colorBgMask: "rgba(0, 0, 0, 0.45)",
  /** Tooltip surface (`colorBgSpotlight`). */
  colorBgSpotlight: "rgba(0, 0, 0, 0.85)",
  colorSuccess: ANTD_COLOR_SUCCESS,
  colorError: ANTD_COLOR_ERROR,
  colorWarning: "#faad14",
  controlHeight: 32,
  controlHeightSM: 24,
  controlHeightLG: 40,
  controlItemBgHover: "rgba(0, 0, 0, 0.04)",
  /** Active option fill (`colorPrimaryBg`, blue-1). */
  controlItemBgActive: "#e6f4ff",
  controlItemBgActiveHover: "#bae0ff",
  /** Focus ring (`controlOutline` / `controlTmpOutline`). */
  controlOutline: "rgba(5, 145, 255, 0.1)",
  controlTmpOutline: "rgba(0, 0, 0, 0.02)",
  controlOutlineWidth: 2,
  borderRadius: 6,
  borderRadiusSM: 4,
  borderRadiusLG: 8,
  borderRadiusXS: 2,
  fontSize: 14,
  fontSizeSM: 12,
  fontSizeLG: 16,
  /** Ant `fontSizeXL`. */
  fontSizeXL: 20,
  /** Ant `fontSizeHeading3`. */
  fontSizeHeading3: 24,
  lineHeight: 1.5714285714285714,
  paddingXXS: 4,
  paddingXS: 8,
  paddingSM: 12,
  padding: 16,
  paddingLG: 24,
  marginXS: 8,
  marginSM: 12,
  margin: 16,
  marginLG: 24,
  boxShadowTertiary: normalizeShadow(
    "0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 1px 6px -1px rgba(0, 0, 0, 0.03), 0 2px 4px 0 rgba(0, 0, 0, 0.03)",
  ),
  /**
   * Popup elevation. Ant `boxShadow` and `boxShadowSecondary` are the same
   * shadow in 6.7.1.
   */
  boxShadowSecondary: normalizeShadow(
    "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
  ),
  /** Ant `boxShadowCard`, the step above popup elevation. */
  boxShadowCard: normalizeShadow(
    "0 1px 2px -2px rgba(0, 0, 0, 0.16), 0 3px 6px 0 rgba(0, 0, 0, 0.12), 0 5px 12px 4px rgba(0, 0, 0, 0.09)",
  ),
} as const;

export type AntdScalars = typeof antdScalars;

export const antdPalettes = {
  blue: [
    "#e6f4ff",
    "#bae0ff",
    "#91caff",
    "#69b1ff",
    "#4096ff",
    ANTD_COLOR_PRIMARY,
    "#0958d9",
    "#003eb3",
    "#002c8c",
    "#001d66",
  ],
  green: [
    "#f6ffed",
    "#d9f7be",
    "#b7eb8f",
    "#95de64",
    "#73d13d",
    ANTD_COLOR_SUCCESS,
    "#389e0d",
    "#237804",
    "#135200",
    "#092b00",
  ],
  red: [
    "#fff1f0",
    "#ffccc7",
    "#ffa39e",
    "#ff7875",
    "#ff4d4f",
    "#f5222d",
    "#cf1322",
    "#a8071a",
    "#820014",
    "#5c0011",
  ],
  /** Ant `gold` preset. `colorWarning` is `#faad14`; Mantine maps it to `orange`. */
  orange: [
    "#fffbe6",
    "#fff1b8",
    "#ffe58f",
    "#ffd666",
    "#ffc53d",
    "#faad14",
    "#d48806",
    "#ad6800",
    "#874d00",
    "#613400",
  ],
  cyan: [
    "#e6fffb",
    "#b5f5ec",
    "#87e8de",
    "#5cdbd3",
    "#36cfc9",
    "#13c2c2",
    "#08979c",
    "#006d75",
    "#00474f",
    "#002329",
  ],
  /**
   * Solid neutral steps for fills and borders. Text roles stay on the rgba
   * scalars (`colorText`, `colorTextSecondary`, `colorTextTertiary`).
   */
  gray: [
    "#fafafa",
    "#f5f5f5",
    "#f0f0f0",
    "#d9d9d9",
    "#bfbfbf",
    "#8c8c8c",
    "#595959",
    "#434343",
    "#262626",
    "#141414",
  ],
  yellow: [
    "#feffe6",
    "#ffffb8",
    "#fffb8f",
    "#fff566",
    "#ffec3d",
    "#fadb14",
    "#d4b106",
    "#ad8b00",
    "#876800",
    "#614700",
  ],
  lime: [
    "#fcffe6",
    "#f4ffb8",
    "#eaff8f",
    "#d3f261",
    "#bae637",
    "#a0d911",
    "#7cb305",
    "#5b8c00",
    "#3f6600",
    "#254000",
  ],
  /**
   * Ant has no teal preset. Generated with `@ant-design/colors` `generate()`
   * from `#20c997` so the seed stays at index 5.
   */
  teal: [
    "#f0fff8",
    "#cafce7",
    "#99f0cd",
    "#6de3b8",
    "#45d6a6",
    "#20c997",
    "#12a37c",
    "#077d62",
    "#015746",
    "#003028",
  ],
  /** Ant `geekblue` preset. */
  indigo: [
    "#f0f5ff",
    "#d6e4ff",
    "#adc6ff",
    "#85a5ff",
    "#597ef7",
    "#2f54eb",
    "#1d39c4",
    "#10239e",
    "#061178",
    "#030852",
  ],
  /** Ant `purple` preset. */
  grape: [
    "#f9f0ff",
    "#efdbff",
    "#d3adf7",
    "#b37feb",
    "#9254de",
    "#722ed1",
    "#531dab",
    "#391085",
    "#22075e",
    "#120338",
  ],
  /**
   * Ant has no violet preset. Generated with `generate()` from `#7c3aed`
   * so it stays distinct from `grape` (`purple`).
   */
  violet: [
    "#f8f0ff",
    "#f0e0ff",
    "#d9b8ff",
    "#bf8fff",
    "#a064fa",
    "#7c3aed",
    "#5b26c7",
    "#4016a1",
    "#290b7a",
    "#190754",
  ],
  /** Ant `magenta` preset. */
  pink: [
    "#fff0f6",
    "#ffd6e7",
    "#ffadd2",
    "#ff85c0",
    "#f759ab",
    "#eb2f96",
    "#c41d7f",
    "#9e1068",
    "#780650",
    "#520339",
  ],
} as const;

export type AntdPaletteName = keyof typeof antdPalettes;

/**
 * Filled color index and on-light text index.
 * Hover is one step lighter than filled. Active is one step darker.
 * Bright ramps use a darker text step so small type stays readable.
 */
export const antdPaletteRoles = {
  blue: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  green: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  red: { filled: 4, text: 6 },
  orange: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  cyan: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  yellow: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  lime: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  teal: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  indigo: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  grape: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  violet: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  pink: { filled: ANTD_PRIMARY_SHADE, text: 6 },
  gray: { filled: ANTD_PRIMARY_SHADE, text: 6 },
} as const satisfies Record<AntdPaletteName, { filled: number; text: number }>;

export const isAntdPaletteName = (value: string): value is AntdPaletteName =>
  value in antdPaletteRoles;

export const paletteTextColor = (
  name: AntdPaletteName,
  scalars: AntdScalars = antdScalars,
) =>
  name === "gray"
    ? scalars.colorTextSecondary
    : antdPalettes[name][antdPaletteRoles[name].text];

export const paletteActiveColor = (name: AntdPaletteName) =>
  antdPalettes[name][antdPaletteRoles[name].filled + 1];

/** Ant component token names mapped to this app's light palette. */
export const antdComponentTokens = {
  Button: {
    paddingInline: antdScalars.padding - 1,
    paddingInlineSM: antdScalars.paddingXS - 1,
    /** Hover border for default buttons; hover text uses `defaultActiveColor`. */
    defaultHoverColor: antdPalettes.blue[4],
    defaultActiveColor: ANTD_COLOR_PRIMARY_TEXT,
    defaultShadow: `0 ${antdScalars.controlOutlineWidth}px 0 ${antdScalars.controlTmpOutline}`,
    primaryShadow: `0 ${antdScalars.controlOutlineWidth}px 0 ${antdScalars.controlOutline}`,
  },
  Input: {
    activeBorderColor: antdScalars.colorPrimary,
    hoverBorderColor: antdPalettes.blue[4],
    activeShadow: `0 0 0 ${antdScalars.controlOutlineWidth}px ${antdScalars.controlOutline}`,
    paddingInline: antdScalars.paddingSM - 1,
    paddingInlineSM: antdScalars.paddingXS - 1,
  },
  Select: {
    optionActiveBg: antdScalars.controlItemBgHover,
    optionSelectedBg: antdScalars.controlItemBgActive,
    optionSelectedColor: antdScalars.colorText,
    optionSelectedFontWeight: 600,
    optionPadding: `5px ${antdScalars.paddingSM}px`,
    optionHeight: antdScalars.controlHeight,
  },
  Tabs: {
    itemColor: antdScalars.colorText,
    itemHoverColor: antdPalettes.blue[4],
    itemSelectedColor: ANTD_COLOR_PRIMARY_TEXT,
    /** Ant fixes this at 32. It is not `margin`. */
    horizontalItemGutter: 32,
    horizontalItemPadding: `${antdScalars.paddingSM}px 0`,
  },
  Table: {
    headerBg: antdScalars.colorFillAlterSolid,
    headerColor: antdScalars.colorText,
    rowHoverBg: antdScalars.colorFillAlterSolid,
    borderColor: antdScalars.colorBorderSecondary,
  },
  Segmented: {
    trackBg: antdScalars.colorBgInset,
    trackPadding: 2,
    itemSelectedBg: antdScalars.colorBgContainer,
    itemSelectedColor: antdScalars.colorText,
  },
  Modal: {
    contentBg: antdScalars.colorBgElevated,
    titleFontSize: antdScalars.fontSizeLG,
    /** Ant `paddingMD`, the block half of `contentPadding`. */
    paddingBlock: 20,
    paddingInline: antdScalars.paddingLG,
    /** Ant `headerMarginBottom` (`marginXS`). */
    headerMarginBottom: antdScalars.marginXS,
  },
} as const;
