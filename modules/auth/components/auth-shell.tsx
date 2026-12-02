"use client";

import { Box, Paper, Stack, Text, Title } from "@mantine/core";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import classes from "./auth-shell.module.css";

export function AuthShell({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const tCommon = useTranslations("Common");

  return (
    <Box className={classes.root} data-testid="auth-shell">
      <Paper className={classes.card} radius="md" withBorder={false}>
        <Stack gap="lg" className={classes.inner}>
          <Stack gap={4}>
            <Text
              component="p"
              className={classes.brand}
              data-testid="auth-brand"
            >
              {tCommon("logo")}
            </Text>
            <Title order={1} className={classes.title}>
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
