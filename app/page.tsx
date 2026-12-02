"use client";

import { AppShell, Box, Container, Stack, Text, Title } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import {
  AppHeaderToolbar,
  AppSkipLink,
} from "@/modules/ui/components/navigation/app-header";

export default function Page() {
  const t = useTranslations("Home");
  const mainRef = useRef<HTMLElement>(null);

  return (
    <AppShell header={{ height: 56 }} padding="md">
      <AppSkipLink
        onClick={() => {
          mainRef.current?.focus();
        }}
      />
      <AppShell.Header>
        <Container size="lg" h="100%" style={{ display: "flex" }}>
          <Box
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              flex: 1,
            }}
          >
            <AppHeaderToolbar />
          </Box>
        </Container>
      </AppShell.Header>
      <AppShell.Main ref={mainRef} id="main-content" tabIndex={-1}>
        <Container size="lg">
          <Stack gap="md">
            <Title order={1}>{t("title")}</Title>
            <Text c="dimmed">{t("empty")}</Text>
          </Stack>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
