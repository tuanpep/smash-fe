"use client";

import { Box, Paper, Stack, Text, Title } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useEffect, useRef, type ReactNode } from "react";

import classes from "./auth-shell.module.css";

export function AuthShell({
  title,
  children,
  footer,
  titleFocusKey,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /**
   * When set (and when it changes), focus moves to the page heading.
   * Omit on form screens that autofocus an input.
   */
  titleFocusKey?: string | number | null;
}) {
  const tCommon = useTranslations("Common");
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (titleFocusKey == null) return;
    const frame = window.requestAnimationFrame(() => {
      titleRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [titleFocusKey]);

  return (
    <Box
      component="main"
      id="main-content"
      tabIndex={-1}
      className={classes.root}
      data-testid="auth-shell"
    >
      <Paper className={classes.card} radius="md" withBorder={false}>
        <Stack gap="lg" className={classes.inner}>
          <Stack gap={4} className={classes["brand-block"]}>
            <Text
              component="p"
              className={classes.brand}
              data-testid="auth-brand"
            >
              {tCommon("logo")}
            </Text>
            <Title
              order={1}
              ref={titleRef}
              tabIndex={-1}
              className={classes.title}
              data-testid="auth-title"
            >
              {title}
            </Title>
          </Stack>
          {children}
          {footer}
        </Stack>
      </Paper>
    </Box>
  );
}
