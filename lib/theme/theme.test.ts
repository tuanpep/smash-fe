import { DEFAULT_THEME, mergeMantineTheme } from "@mantine/core";
import { expect, test } from "vitest";

import {
  ANTD_COLOR_ERROR,
  ANTD_COLOR_PRIMARY,
  ANTD_COLOR_PRIMARY_TEXT,
  ANTD_COLOR_SUCCESS,
  ANTD_PRIMARY_SHADE,
  antdPalettes,
  antdScalars,
} from "./antd-tokens";
import { cssVariablesResolver, theme } from "./theme";

test("uses Ant Design default tokens", () => {
  const resolved = mergeMantineTheme(DEFAULT_THEME, theme);

  expect(resolved.primaryColor).toBe("blue");
  expect(resolved.primaryShade).toBe(ANTD_PRIMARY_SHADE);
  expect(resolved.defaultRadius).toBe("md");
  expect(resolved.autoContrast).toBe(true);
  expect(resolved.fontFamily).toContain("-apple-system");
  expect(resolved.fontFamily).toContain("Segoe UI");
  expect(resolved.colors.blue[ANTD_PRIMARY_SHADE]).toBe(ANTD_COLOR_PRIMARY);
  expect(resolved.colors.blue[0]).toBe("#e6f4ff");
  expect(resolved.colors.blue[9]).toBe("#001d66");
  expect(resolved.colors.green[ANTD_PRIMARY_SHADE]).toBe(ANTD_COLOR_SUCCESS);
  expect(resolved.colors.green[9]).toBe("#092b00");
  expect(resolved.colors.red[4]).toBe(ANTD_COLOR_ERROR);
  expect(resolved.colors.yellow[ANTD_PRIMARY_SHADE]).toBe("#fadb14");
  expect(resolved.colors.lime[ANTD_PRIMARY_SHADE]).toBe("#a0d911");
  expect(resolved.colors.teal[ANTD_PRIMARY_SHADE]).toBe("#20c997");
  expect(resolved.colors.indigo[ANTD_PRIMARY_SHADE]).toBe("#2f54eb");
  expect(resolved.colors.grape[ANTD_PRIMARY_SHADE]).toBe("#722ed1");
  expect(resolved.colors.violet[ANTD_PRIMARY_SHADE]).toBe("#7c3aed");
  expect(resolved.colors.pink[ANTD_PRIMARY_SHADE]).toBe("#eb2f96");
  expect(resolved.fontSizes.lg).toBe(`${antdScalars.fontSizeXL}px`);
  expect(resolved.fontSizes.xl).toBe(`${antdScalars.fontSizeHeading3}px`);
  expect(resolved.shadows.xl).toBe(antdScalars.boxShadowCard);
  expect(resolved.respectReducedMotion).toBe(true);
  expect(antdScalars.colorBgLayout).toBe("#f5f5f5");
  expect(antdScalars.colorBgInset).toBe("#f5f5f5");
  expect(antdScalars.colorBgContainer).toBe("#ffffff");
  expect(antdScalars.colorBgElevated).toBe("#ffffff");
  expect(resolved.shadows.xs).toBe(antdScalars.boxShadowTertiary);
  expect(resolved.shadows.sm).toBe(antdScalars.boxShadowTertiary);
  expect(resolved.radius.md).toBe(`${antdScalars.borderRadius}px`);
  expect(resolved.shadows.md).toBe(antdScalars.boxShadowSecondary);
  expect(resolved.shadows.lg).toBe(antdScalars.boxShadowSecondary);
  expect(theme.components?.Input?.defaultProps?.size).toBe("sm");
  expect(theme.components?.Button?.defaultProps?.size).toBe("sm");
  expect(theme.components?.Button?.defaultProps?.variant).toBe("default");
});

test("maps popup chrome to Ant elevation", () => {
  const menuDefaults = theme.components?.Menu?.defaultProps as
    { shadow?: string; radius?: string; zIndex?: number } | undefined;

  expect(menuDefaults).toMatchObject({
    shadow: "md",
    radius: "lg",
    zIndex: 1400,
  });

  const selectDefaults = theme.components?.Select?.defaultProps as
    | {
        comboboxProps?: {
          shadow?: string;
          radius?: string;
          withinPortal?: boolean;
        };
      }
    | undefined;

  expect(selectDefaults?.comboboxProps).toMatchObject({
    withinPortal: true,
    shadow: "md",
    radius: "lg",
  });
});

test("styles line tabs and table headers like Ant", () => {
  const tabsDefaults = theme.components?.Tabs?.defaultProps as
    { variant?: string; radius?: number; color?: string } | undefined;

  expect(tabsDefaults).toMatchObject({
    variant: "default",
    radius: 0,
    color: "blue",
  });

  const tableStyles = theme.components?.Table?.styles as
    { th?: { fontWeight?: number; fontSize?: string } } | undefined;

  expect(tableStyles?.th?.fontWeight).toBe(600);
  expect(tableStyles?.th?.fontSize).toBe(`${antdScalars.fontSize}px`);

  const tableDefaults = theme.components?.Table?.defaultProps as
    { highlightOnHoverColor?: string } | undefined;

  expect(tableDefaults?.highlightOnHoverColor).toBe(
    antdScalars.colorFillAlterSolid,
  );

  const resolved = mergeMantineTheme(DEFAULT_THEME, theme);
  const variables = cssVariablesResolver(resolved);

  expect(variables.variables["--antd-tab-gap"]).toBe("32px");
  expect(variables.variables["--antd-tab-color"]).toBe(antdScalars.colorText);
  expect(variables.variables["--antd-tab-hover-color"]).toBe(
    antdPalettes.blue[4],
  );
});

test("resolves light text, borders, and 32px controls", () => {
  const resolved = mergeMantineTheme(DEFAULT_THEME, theme);
  const variables = cssVariablesResolver(resolved);

  expect(variables.variables["--antd-control-height"]).toBe("32px");
  expect(variables.variables["--antd-control-height-sm"]).toBe("24px");
  expect(variables.variables["--antd-control-height-lg"]).toBe("40px");
  expect(variables.light["--mantine-color-body"]).toBe("#ffffff");
  expect(variables.light["--mantine-color-text"]).toBe("rgba(0, 0, 0, 0.88)");
  expect(variables.light["--mantine-color-anchor"]).toBe(
    ANTD_COLOR_PRIMARY_TEXT,
  );
  expect(variables.light["--mantine-color-default-border"]).toBe("#d9d9d9");
  expect(variables.light["--mantine-color-error"]).toBe("#cb272d");
  expect(variables.light["--mantine-color-success"]).toBe("#008026");
  expect(variables.light["--mantine-color-blue-filled"]).toBe(
    ANTD_COLOR_PRIMARY,
  );
  expect(variables.light["--mantine-color-blue-filled-hover"]).toBe(
    antdPalettes.blue[4],
  );
  expect(variables.light["--mantine-color-blue-light"]).toBe(
    antdPalettes.blue[0],
  );
  expect(variables.light["--mantine-color-red-filled"]).toBe(ANTD_COLOR_ERROR);
  expect(variables.light["--mantine-color-gray-light-color"]).toBe(
    antdScalars.colorTextSecondary,
  );
  expect(variables.variables["--antd-input-focus-border"]).toBe(
    ANTD_COLOR_PRIMARY,
  );
  expect(variables.variables["--antd-tab-selected-color"]).toBe(
    ANTD_COLOR_PRIMARY_TEXT,
  );
});

test("reads the page background from theme.other", () => {
  const resolved = mergeMantineTheme(DEFAULT_THEME, theme);
  const variables = cssVariablesResolver({
    ...resolved,
    other: {
      ...resolved.other,
      antd: { ...antdScalars, colorBgContainer: "#eeeeee" },
    },
  });

  expect(variables.light["--mantine-color-body"]).toBe("#eeeeee");
});

test("resolves Ant filled and light variant colors", () => {
  const resolved = mergeMantineTheme(DEFAULT_THEME, theme);
  const primary = resolved.variantColorResolver({
    color: "blue",
    theme: resolved,
    variant: "filled",
  });
  const error = resolved.variantColorResolver({
    color: "red",
    theme: resolved,
    variant: "filled",
  });
  const info = resolved.variantColorResolver({
    color: "blue",
    theme: resolved,
    variant: "light",
  });

  expect(primary.background).toBe(ANTD_COLOR_PRIMARY);
  expect(primary.hover).toBe(antdPalettes.blue[4]);
  expect(error.background).toBe(ANTD_COLOR_ERROR);
  expect(error.hover).toBe(antdPalettes.red[3]);
  expect(info.background).toBe(antdPalettes.blue[0]);
  expect(info.hover).toBe(antdPalettes.blue[1]);
  expect(info.color).toBe(ANTD_COLOR_PRIMARY_TEXT);
});
