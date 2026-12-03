import { antdScalars } from "./antd-tokens";

export const dropdownZIndex = 1400;

export const elevatedDropdownProps = {
  shadow: "md",
  radius: "lg",
  offset: 4,
  transitionProps: { duration: 200 },
} as const;

export const elevatedDropdownPanelStyles = {
  dropdown: {
    backgroundColor: antdScalars.colorBgElevated,
    border: `1px solid ${antdScalars.colorBorderSecondary}`,
    padding: antdScalars.paddingXXS,
  },
} as const;

export const selectComboboxProps = {
  withinPortal: true,
  ...elevatedDropdownProps,
  zIndex: dropdownZIndex,
} as const;
