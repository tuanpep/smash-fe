import {
  Accordion,
  Breadcrumbs,
  Burger,
  Menubar,
  NavLink,
  Splitter,
  Stepper,
  Toolbar,
  Tree,
} from "@mantine/core";

import { ANTD_COLOR_PRIMARY_TEXT, antdScalars } from "./antd-tokens";

export const navigationComponents = {
  Burger: Burger.extend({
    defaultProps: { size: 16, lineSize: 2, color: "var(--mantine-color-text)" },
    styles: {
      root: {
        display: "grid",
        placeItems: "center",
        minWidth: antdScalars.controlHeight,
        minHeight: antdScalars.controlHeight,
        borderRadius: antdScalars.borderRadius,
      },
    },
  }),
  Accordion: Accordion.extend({
    defaultProps: { variant: "contained", radius: "lg" },
    styles: (_theme, { variant }) =>
      variant === "contained"
        ? {
            item: { borderColor: antdScalars.colorBorder },
            control: {
              backgroundColor: antdScalars.colorFillAlter,
              padding: `${antdScalars.paddingSM}px ${antdScalars.padding}px`,
            },
            panel: { backgroundColor: antdScalars.colorBgContainer },
            content: { padding: antdScalars.padding },
          }
        : {},
  }),
  Breadcrumbs: Breadcrumbs.extend({
    styles: {
      root: { fontSize: antdScalars.fontSize },
      separator: {
        color: antdScalars.colorTextTertiary,
        marginInline: antdScalars.marginXS,
      },
    },
  }),
  NavLink: NavLink.extend({
    defaultProps: { variant: "subtle" },
    styles: (_theme, { active }) => ({
      root: {
        minHeight: antdScalars.controlHeightLG,
        borderRadius: antdScalars.borderRadiusLG,
        backgroundColor: active ? antdScalars.controlItemBgActive : undefined,
        color: active ? ANTD_COLOR_PRIMARY_TEXT : antdScalars.colorText,
      },
      label: {
        fontSize: antdScalars.fontSize,
        fontWeight: 400,
        color: active ? ANTD_COLOR_PRIMARY_TEXT : undefined,
      },
    }),
  }),
  Menubar: Menubar.extend({
    styles: {
      target: { borderRadius: antdScalars.borderRadiusSM },
    },
  }),
  Stepper: Stepper.extend({
    defaultProps: { size: "sm", iconSize: antdScalars.controlHeight },
    styles: {
      stepDescription: { color: antdScalars.colorTextDescription },
    },
  }),
  Tree: Tree.extend({
    defaultProps: { levelOffset: "lg" },
  }),
  Toolbar: Toolbar.extend({
    defaultProps: { size: "sm", radius: "md" },
  }),
  Splitter: Splitter.extend({
    defaultProps: {
      lineSize: 1,
      handleColor: antdScalars.colorBorderSecondary,
    },
  }),
};
