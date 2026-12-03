import {
  ActionIcon,
  ActionBar,
  Anchor,
  AppShell,
  Badge,
  Button,
  Checkbox,
  CloseButton,
  Combobox,
  createTheme,
  Dialog,
  Drawer,
  HoverCard,
  Input,
  InputBase,
  Menu,
  Modal,
  MultiSelect,
  NativeSelect,
  NumberInput,
  Pagination,
  Paper,
  Popover,
  Radio,
  SegmentedControl,
  Select,
  Table,
  Tabs,
  Text,
  Textarea,
  TextInput,
  Tooltip,
  Tour,
} from "@mantine/core";

import {
  ANTD_PRIMARY_SHADE,
  antdComponentTokens,
  antdScalars,
  isAntdPaletteName,
  paletteActiveColor,
} from "./antd-tokens";
import { displayComponents } from "./display-components";
import {
  dropdownZIndex,
  elevatedDropdownPanelStyles,
  elevatedDropdownProps,
  selectComboboxProps,
} from "./dropdown";
import { formComponents } from "./form-components";
import { navigationComponents } from "./navigation-components";
import { semanticTextStyle } from "./semantic-colors";

const OVERLAY_Z_INDEX = {
  modal: 1300,
  menu: dropdownZIndex,
  popover: dropdownZIndex,
  stackedModal: 1500,
  tooltip: 1600,
  notification: 1700,
} as const;

/** Sizes above Ant's 40px large control, kept for Mantine's lg and xl. */
const extendedControlSize = {
  lg: "48px",
  xl: "56px",
} as const;

const controlSizeVariables = (prefix: string) => ({
  [`--${prefix}-xs`]: `${antdScalars.controlHeightSM}px`,
  [`--${prefix}-sm`]: `${antdScalars.controlHeight}px`,
  [`--${prefix}-md`]: `${antdScalars.controlHeightLG}px`,
  [`--${prefix}-lg`]: extendedControlSize.lg,
  [`--${prefix}-xl`]: extendedControlSize.xl,
});

/** Ant elevated panels use `borderRadiusLG` (theme `lg`). */
const elevatedRadius = "lg" as const;
/** Theme shadow key mapped to Ant `boxShadowSecondary`. */
const elevatedShadow = "md" as const;
const defaultControlSize = "sm" as const;

const tooltipPanelStyles = {
  tooltip: {
    fontSize: `${antdScalars.fontSize}px`,
    padding: `${antdScalars.paddingXS - 2}px ${antdScalars.paddingXS}px`,
    boxShadow: antdScalars.boxShadowSecondary,
  },
} as const;

const inputDefaults = {
  size: defaultControlSize,
} as const;

const {
  Button: buttonTokens,
  Modal: modalTokens,
  Segmented,
} = antdComponentTokens;

export const themeComponents = createTheme({
  components: {
    ...displayComponents,
    ...formComponents,
    ...navigationComponents,
    Text: Text.extend({
      styles: (theme, { c }) => semanticTextStyle(c, theme),
    }),
    Input: Input.extend({
      defaultProps: inputDefaults,
      styles: (_theme, props) => {
        const variant = props.variant ?? "default";
        const quiet = variant === "default" && !props.error && !props.success;
        return {
          wrapper: {
            ...controlSizeVariables("input-height"),
            ...(quiet
              ? {
                  "--input-bd": antdScalars.colorBorder,
                  "--input-bd-focus":
                    antdComponentTokens.Input.activeBorderColor,
                  "--input-padding": `${
                    props.size === "xs"
                      ? antdComponentTokens.Input.paddingInlineSM
                      : antdComponentTokens.Input.paddingInline
                  }px`,
                }
              : {}),
          },
        };
      },
    }),
    InputBase: InputBase.extend({ defaultProps: inputDefaults }),
    Button: Button.extend({
      defaultProps: {
        size: defaultControlSize,
        variant: "default",
      },
      vars: (_theme, { variant }) => ({
        root: {
          ...controlSizeVariables("button-height"),
          "--button-padding-x-xs": `${buttonTokens.paddingInlineSM}px`,
          "--button-padding-x-sm": `${buttonTokens.paddingInline}px`,
          "--button-padding-x-md": `${buttonTokens.paddingInline}px`,
          "--button-hover":
            variant === "default" ? antdScalars.colorBgContainer : undefined,
          "--button-hover-color":
            variant === "default" ? buttonTokens.defaultHoverColor : undefined,
        },
      }),
      styles: (theme, { variant, color }) => {
        if (variant !== "filled") {
          return {};
        }
        const name = typeof color === "string" ? color : theme.primaryColor;
        return {
          root: {
            ...(isAntdPaletteName(name)
              ? { "--antd-button-active-bg": paletteActiveColor(name) }
              : {}),
            ...(color
              ? {}
              : { "--antd-button-elevation": buttonTokens.primaryShadow }),
          },
        };
      },
    }),
    SegmentedControl: SegmentedControl.extend({
      defaultProps: {
        size: "sm",
        withItemsBorders: false,
      },
      styles: {
        root: {
          backgroundColor: Segmented.trackBg,
          padding: Segmented.trackPadding,
        },
      },
      vars: (_theme, { color }) => ({
        root: {
          "--sc-color": color ? undefined : Segmented.itemSelectedBg,
          "--sc-label-color": color ? undefined : Segmented.itemSelectedColor,
        },
      }),
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: {
        size: "sm",
        variant: "subtle",
      },
      vars: () => ({
        root: controlSizeVariables("ai-size-input"),
      }),
    }),
    CloseButton: CloseButton.extend({
      defaultProps: { radius: "sm" },
    }),
    TextInput: TextInput.extend({ defaultProps: inputDefaults }),
    NumberInput: NumberInput.extend({ defaultProps: inputDefaults }),
    Select: Select.extend({
      defaultProps: {
        ...inputDefaults,
        comboboxProps: selectComboboxProps,
      },
      styles: elevatedDropdownPanelStyles,
    }),
    MultiSelect: MultiSelect.extend({
      defaultProps: {
        ...inputDefaults,
        comboboxProps: selectComboboxProps,
      },
      styles: elevatedDropdownPanelStyles,
    }),
    NativeSelect: NativeSelect.extend({ defaultProps: inputDefaults }),
    Textarea: Textarea.extend({
      defaultProps: {
        ...inputDefaults,
        minRows: 3,
        autosize: false,
      },
    }),
    Checkbox: Checkbox.extend({
      defaultProps: {
        size: "xs",
        radius: "sm",
      },
    }),
    Radio: Radio.extend({
      defaultProps: {
        size: "xs",
      },
    }),
    Tabs: Tabs.extend({
      defaultProps: {
        color: "blue",
        radius: 0,
        variant: "default",
        activateTabWithKeyboard: true,
      },
    }),
    Table: Table.extend({
      defaultProps: {
        highlightOnHover: true,
        highlightOnHoverColor: antdComponentTokens.Table.rowHoverBg,
        withTableBorder: false,
        borderColor: antdComponentTokens.Table.borderColor,
        withColumnBorders: false,
        verticalSpacing: "md",
        horizontalSpacing: "md",
      },
      styles: {
        thead: {
          backgroundColor: antdComponentTokens.Table.headerBg,
        },
        th: {
          backgroundColor: antdComponentTokens.Table.headerBg,
          color: antdComponentTokens.Table.headerColor,
          fontSize: `${antdScalars.fontSize}px`,
          fontWeight: 600,
          lineHeight: String(antdScalars.lineHeight),
        },
      },
    }),
    Badge: Badge.extend({
      defaultProps: {
        variant: "light",
        radius: "sm",
        size: "sm",
      },
    }),
    Anchor: Anchor.extend({
      defaultProps: {
        c: `blue.${ANTD_PRIMARY_SHADE}`,
        underline: "hover",
      },
      styles: (theme, { c }) => semanticTextStyle(c, theme),
    }),
    Paper: Paper.extend({
      defaultProps: {
        radius: elevatedRadius,
        withBorder: true,
      },
      styles: {
        root: {
          backgroundColor: antdScalars.colorBgContainer,
          borderColor: antdScalars.colorBorderSecondary,
        },
      },
    }),
    Pagination: Pagination.extend({
      defaultProps: {
        size: "md",
      },
      vars: () => ({
        root: {
          "--pagination-control-fz": `${antdScalars.fontSize}px`,
        },
      }),
    }),
    Modal: Modal.extend({
      defaultProps: {
        zIndex: OVERLAY_Z_INDEX.modal,
        radius: elevatedRadius,
        centered: true,
        size: 520,
        padding: modalTokens.paddingInline,
        overlayProps: {
          backgroundOpacity: 0.45,
          blur: 0,
        },
      },
      styles: {
        content: {
          backgroundColor: modalTokens.contentBg,
          boxShadow: antdScalars.boxShadowSecondary,
        },
        header: {
          backgroundColor: modalTokens.contentBg,
          minHeight: "auto",
          paddingTop: modalTokens.paddingBlock,
          paddingBottom: modalTokens.headerMarginBottom,
          paddingInline: modalTokens.paddingInline,
        },
        title: {
          fontSize: modalTokens.titleFontSize,
          fontWeight: 600,
        },
        body: { paddingTop: 0, paddingBottom: modalTokens.paddingBlock },
      },
    }),
    Drawer: Drawer.extend({
      defaultProps: {
        zIndex: OVERLAY_Z_INDEX.modal,
        withinPortal: true,
        radius: 0,
        offset: 0,
        padding: "lg",
        overlayProps: {
          backgroundOpacity: 0.45,
          blur: 0,
        },
      },
      styles: {
        header: {
          backgroundColor: antdScalars.colorBgContainer,
          borderBottom: `1px solid ${antdScalars.colorBorderSecondary}`,
          minHeight: "auto",
          paddingBlock: antdScalars.padding,
        },
        title: {
          fontSize: modalTokens.titleFontSize,
          fontWeight: 600,
        },
      },
    }),
    Combobox: Combobox.extend({
      defaultProps: {
        withinPortal: true,
        ...elevatedDropdownProps,
        zIndex: OVERLAY_Z_INDEX.popover,
        dropdownPadding: antdScalars.paddingXXS,
        size: defaultControlSize,
      },
      styles: elevatedDropdownPanelStyles,
    }),
    Menu: Menu.extend({
      defaultProps: {
        zIndex: OVERLAY_Z_INDEX.menu,
        ...elevatedDropdownProps,
      },
      styles: {
        ...elevatedDropdownPanelStyles,
        item: {
          fontSize: `${antdScalars.fontSize}px`,
          borderRadius: `${antdScalars.borderRadiusSM}px`,
          minHeight: antdScalars.controlHeight,
          "--menu-item-hover": antdScalars.controlItemBgHover,
        },
        label: {
          fontSize: `${antdScalars.fontSizeSM}px`,
          color: antdScalars.colorTextDescription,
        },
        divider: {
          borderColor: antdScalars.colorBorderSecondary,
          marginTop: antdScalars.paddingXXS,
          marginBottom: antdScalars.paddingXXS,
        },
      },
    }),
    Popover: Popover.extend({
      defaultProps: {
        zIndex: OVERLAY_Z_INDEX.popover,
        ...elevatedDropdownProps,
        radius: elevatedRadius,
      },
      styles: {
        dropdown: {
          ...elevatedDropdownPanelStyles.dropdown,
          padding: antdScalars.paddingSM,
          borderRadius: antdScalars.borderRadiusLG,
        },
      },
    }),
    HoverCard: HoverCard.extend({
      defaultProps: {
        zIndex: OVERLAY_Z_INDEX.popover,
        ...elevatedDropdownProps,
        radius: elevatedRadius,
      },
    }),
    Dialog: Dialog.extend({
      defaultProps: {
        radius: elevatedRadius,
        shadow: elevatedShadow,
        p: "md",
      },
    }),
    Tour: Tour.extend({
      defaultProps: {
        zIndex: OVERLAY_Z_INDEX.tooltip,
        overlayColor: antdScalars.colorBgMask,
        tooltipShadow: elevatedShadow,
      },
      styles: {
        tooltip: {
          backgroundColor: antdScalars.colorBgElevated,
          borderRadius: antdScalars.borderRadiusLG,
        },
        title: { fontSize: antdScalars.fontSizeLG, fontWeight: 600 },
      },
    }),
    ActionBar: ActionBar.extend({
      defaultProps: { radius: elevatedRadius, shadow: elevatedShadow },
    }),
    Tooltip: Tooltip.extend({
      defaultProps: {
        zIndex: OVERLAY_Z_INDEX.tooltip,
        openDelay: 100,
        closeDelay: 100,
        offset: 4,
        radius: "md",
        withArrow: true,
        color: antdScalars.colorBgSpotlight,
        transitionProps: elevatedDropdownProps.transitionProps,
        events: { hover: true, focus: true, touch: false },
      },
      styles: {
        tooltip: {
          ...tooltipPanelStyles.tooltip,
          maxWidth: 250,
        },
      },
    }),
    AppShell: AppShell.extend({
      styles: {
        header: {
          backgroundColor: antdScalars.colorBgContainer,
          borderBottom: `1px solid ${antdScalars.colorBorderSecondary}`,
        },
        navbar: {
          backgroundColor: antdScalars.colorBgContainer,
          borderRight: `1px solid ${antdScalars.colorBorderSecondary}`,
        },
        main: {
          backgroundColor: antdScalars.colorBgContainer,
        },
      },
    }),
  },
});
