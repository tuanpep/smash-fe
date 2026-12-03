import {
  createTheme,
  mergeThemeOverrides,
  type CSSVariablesResolver,
} from "@mantine/core";

import { ANTD_PRIMARY_SHADE, antdComponentTokens } from "./antd-tokens";
import { themeComponents } from "./components";
import { levelBadge, levelOrder, semanticText } from "./smash-tokens";
import { themeTokens } from "./tokens";
import { antdColorSchemeVariables, readAntdScalars } from "./variant-colors";

const smashProduct = createTheme({
  other: {
    levelBadge,
    levelOrder,
    semanticText,
    touchTarget: 44,
    controlHeightTouch: 48,
    otpLength: 6,
    otpResendCooldownSeconds: 60,
    otpMaxWrongAttempts: 5,
    levelReAskMax: 3,
    completenessCardHideDays: 14,
    hostEmailVisibleDays: 7,
    guestHoldMinutes: 10,
    guestHoldAnnounceAtSeconds: [300, 120, 60, 30],
    guestCodeMaxAttempts: 5,
    lateCancelCutoffMinutes: 120,
    defaultNamePrefix: "Player",
    defaultNameSuffixLength: 4,
    sheetMaxHeight: "92dvh",
  },
});

export const theme = mergeThemeOverrides(
  themeTokens,
  themeComponents,
  smashProduct,
);

const { Button, Input, Select, Tabs } = antdComponentTokens;

function levelVariables() {
  return Object.fromEntries(
    Object.entries(levelBadge).flatMap(([id, { bg, fg, border }]) => [
      [`--smash-level-${id}-bg`, bg],
      [`--smash-level-${id}-fg`, fg],
      [`--smash-level-${id}-bd`, border],
    ]),
  );
}

export const cssVariablesResolver: CSSVariablesResolver = (theme) => {
  const antd = readAntdScalars(theme);

  return {
    variables: {
      "--antd-control-height-sm": `${antd.controlHeightSM}px`,
      "--antd-control-height": `${antd.controlHeight}px`,
      "--antd-control-height-lg": `${antd.controlHeightLG}px`,
      "--antd-motion-duration-mid": "0.2s",
      "--antd-motion-ease": "cubic-bezier(0.645, 0.045, 0.355, 1)",
      "--antd-color-border": antd.colorBorder,
      "--antd-color-border-secondary": antd.colorBorderSecondary,
      "--antd-color-bg-layout": antd.colorBgLayout,
      "--antd-color-bg-container": antd.colorBgContainer,
      "--antd-color-bg-elevated": antd.colorBgElevated,
      "--antd-color-bg-text-hover": antd.colorFillSecondary,
      "--antd-color-fill": antd.colorFillSecondary,
      "--antd-color-fill-alter": antd.colorFillAlter,
      "--antd-color-text-secondary": antd.colorTextSecondary,
      "--antd-icon-color": antd.colorTextTertiary,
      "--antd-icon-hover-bg": antd.colorFillSecondary,
      "--antd-primary-active": Button.defaultActiveColor,
      "--antd-button-hover": Button.defaultHoverColor,
      "--antd-button-shadow": Button.defaultShadow,
      "--antd-input-focus-shadow": Input.activeShadow,
      "--antd-input-focus-border": Input.activeBorderColor,
      "--antd-input-hover-border": Input.hoverBorderColor,
      "--antd-control-item-bg-hover": antd.controlItemBgHover,
      "--antd-option-active-bg": Select.optionActiveBg,
      "--antd-option-selected-bg": Select.optionSelectedBg,
      "--antd-option-selected-hover-bg": antd.controlItemBgActiveHover,
      "--antd-option-selected-color": Select.optionSelectedColor,
      "--antd-option-selected-weight": String(Select.optionSelectedFontWeight),
      "--antd-option-padding": Select.optionPadding,
      "--antd-option-height": `${Select.optionHeight}px`,
      "--antd-tab-color": Tabs.itemColor,
      "--antd-tab-hover-color": Tabs.itemHoverColor,
      "--antd-tab-selected-color": Tabs.itemSelectedColor,
      "--antd-tab-gap": `${Tabs.horizontalItemGutter}px`,
      "--antd-tab-padding": Tabs.horizontalItemPadding,
      "--smash-control-height-touch": `${antd.controlHeightLG + 8}px`,
      "--smash-touch-target": "44px",
      "--smash-radius-control": `${antd.borderRadius}px`,
      "--smash-radius-card": `${antd.borderRadiusLG}px`,
      "--smash-sheet-radius": `${antd.borderRadiusLG}px ${antd.borderRadiusLG}px 0 0`,
      "--smash-input-font-size-touch": `${antd.fontSizeLG}px`,
    },
    light: {
      "--mantine-color-body": antd.colorBgContainer,
      "--mantine-color-text": antd.colorText,
      "--mantine-color-anchor": antd.colorLink,
      "--mantine-color-placeholder": antd.colorTextPlaceholder,
      "--mantine-color-default": antd.colorBgContainer,
      "--mantine-color-default-hover": antd.controlItemBgHover,
      "--mantine-color-default-color": antd.colorText,
      "--mantine-color-default-border": antd.colorBorder,
      "--mantine-color-disabled": antd.controlItemBgHover,
      "--mantine-color-disabled-border": antd.colorBorder,
      "--mantine-color-disabled-color": antd.colorTextPlaceholder,
      ...antdColorSchemeVariables(theme),
      "--mantine-color-dimmed": semanticText.dimmed,
      "--mantine-color-error": semanticText.error,
      "--mantine-color-success": semanticText.success,
      "--smash-input-border": antd.colorBorder,
      "--smash-warning-text": semanticText.warning,
      "--smash-primary-hover": `var(--mantine-color-blue-${ANTD_PRIMARY_SHADE - 1})`,
      "--smash-primary-active": `var(--mantine-color-blue-${ANTD_PRIMARY_SHADE + 1})`,
      "--smash-focus-ring": `2px solid var(--mantine-color-blue-${ANTD_PRIMARY_SHADE})`,
      ...levelVariables(),
    },
    dark: {
      ...levelVariables(),
      "--smash-input-border": antd.colorBorder,
      "--smash-warning-text": semanticText.warning,
      "--smash-primary-hover": `var(--mantine-color-blue-${ANTD_PRIMARY_SHADE - 1})`,
      "--smash-primary-active": `var(--mantine-color-blue-${ANTD_PRIMARY_SHADE + 1})`,
      "--smash-focus-ring": `2px solid var(--mantine-color-blue-${ANTD_PRIMARY_SHADE})`,
    },
  };
};
