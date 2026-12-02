"use client";

import {
  ActionIcon,
  Alert,
  Anchor,
  AppShell,
  Avatar,
  Box,
  Breadcrumbs,
  Burger,
  Button,
  Card,
  Container,
  EmptyState,
  Group,
  Indicator,
  Menu,
  Modal,
  NavLink,
  Progress,
  RingProgress,
  ScrollArea,
  SimpleGrid,
  Stack,
  Stepper,
  Text,
  TextInput,
  ThemeIcon,
  Tooltip,
  Tree,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconArchive,
  IconCircleCheck,
  IconCopy,
  IconDeviceFloppy,
  IconDots,
  IconEyeCheck,
  IconGitPullRequest,
  IconHelp,
  IconListCheck,
  IconListDetails,
  IconRocket,
  IconSearch,
  IconSend,
  IconSnowflake,
} from "@tabler/icons-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { Statistic } from "@/modules/ui/components/display/statistic";
import { Message } from "@/modules/ui/components/feedback/message";
import {
  AppHeaderToolbar,
  AppSkipLink,
} from "@/modules/ui/components/navigation/app-header";
import { BackTop } from "@/modules/ui/components/navigation/back-top";
import { PageHeader } from "@/modules/ui/components/navigation/page-header";

import { ChangesSection } from "./changes-section";
import { ReviewSection } from "./review-section";
import { RolloutSection } from "./rollout-section";
import classes from "./release-desk.module.css";

const navigationId = "release-menu";
const sections = ["changes", "review", "rollout"] as const;
const sectionIcons = {
  changes: IconListDetails,
  review: IconEyeCheck,
  rollout: IconRocket,
} as const;

export function ReleaseDesk() {
  const t = useTranslations("Release");
  const locale = useLocale();
  const [menuOpened, { close, toggle }] = useDisclosure(false);
  const [scheduleOpened, schedule] = useDisclosure(false);
  const [section, setSection] = useState<(typeof sections)[number]>("changes");
  const [query, setQuery] = useState("");
  const menuToggle = useRef<HTMLButtonElement>(null);
  const search = query.toLowerCase().replace(/[\s-]+/g, "");
  const matches = sections.filter((id) =>
    t(`sections.${id}`)
      .toLowerCase()
      .replace(/[\s-]+/g, "")
      .includes(search),
  );
  const services = [
    {
      value: "billing",
      label: t("billing"),
      children: [
        { value: "payments", label: t("payments") },
        { value: "invoices", label: t("invoices") },
      ],
    },
  ];

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{
        width: 240,
        breakpoint: "sm",
        collapsed: { mobile: !menuOpened },
      }}
      padding="md"
    >
      <AppSkipLink onClick={close} />
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="xs" wrap="nowrap" miw={0}>
            <Burger
              ref={menuToggle}
              size="sm"
              hiddenFrom="sm"
              opened={menuOpened}
              onClick={toggle}
              aria-label={t("toggleMenu")}
              aria-expanded={menuOpened}
              aria-controls={navigationId}
            />
            <Anchor
              href="/"
              onClick={close}
              c="inherit"
              fw={600}
              underline="never"
              truncate
            >
              {t("product")}
            </Anchor>
          </Group>
          <AppHeaderToolbar />
        </Group>
      </AppShell.Header>
      <AppShell.Navbar
        id={navigationId}
        aria-label={t("menu")}
        className={menuOpened ? undefined : classes.collapsed}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.defaultPrevented || !menuOpened)
            return;
          close();
          menuToggle.current?.focus();
        }}
      >
        <AppShell.Section p="sm">
          <TextInput
            label={t("search")}
            value={query}
            leftSection={<IconSearch size={16} aria-hidden />}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </AppShell.Section>
        <AppShell.Section grow component={ScrollArea}>
          <Stack gap="sm" px="sm" pb="md">
            {matches.length ? (
              matches.map((id) => {
                const Icon = sectionIcons[id];
                return (
                  <NavLink
                    key={id}
                    href={`#${id}`}
                    label={t(`sections.${id}`)}
                    leftSection={<Icon size={18} aria-hidden />}
                    active={section === id}
                    aria-current={section === id ? "page" : undefined}
                    onClick={() => {
                      setSection(id);
                      if (!menuOpened) return;
                      close();
                      menuToggle.current?.focus();
                    }}
                  />
                );
              })
            ) : (
              <Text size="sm" role="status">
                {t("empty")}
              </Text>
            )}
            <Text size="xs" fw={600} c="dimmed" px="sm">
              {t("services")}
            </Text>
            <Tree data={services} aria-label={t("services")} />
          </Stack>
        </AppShell.Section>
        <AppShell.Section p="sm">
          <Group gap="sm">
            <Box role="group" aria-label={t("presence")} w="fit-content">
              <Indicator w="fit-content">
                <Avatar name="Alex Chen" color="initials" />
              </Indicator>
            </Box>
            <Text size="sm">Alex Chen</Text>
          </Group>
        </AppShell.Section>
      </AppShell.Navbar>
      <AppShell.Main id="main-content" tabIndex={-1}>
        <Container size="lg" px={0} py="sm">
          <Stack gap="xl">
            <PageHeader
              title={t("title")}
              subtitle={t("subtitle")}
              breadcrumb={
                <Breadcrumbs>
                  <Anchor href="/">{t("product")}</Anchor>
                  <Anchor href="#changes">{t("crumbReleases")}</Anchor>
                  <Text span>{t("version")}</Text>
                </Breadcrumbs>
              }
              actions={
                <>
                  <Button
                    leftSection={<IconSend size={16} aria-hidden />}
                    onClick={schedule.open}
                  >
                    {t("publish")}
                  </Button>
                  <Button
                    variant="default"
                    leftSection={<IconDeviceFloppy size={16} aria-hidden />}
                  >
                    {t("saveDraft")}
                  </Button>
                  <Menu>
                    <Menu.Target>
                      <Button
                        variant="default"
                        leftSection={<IconDots size={16} aria-hidden />}
                      >
                        {t("more")}
                      </Button>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item
                        leftSection={<IconArchive size={16} aria-hidden />}
                      >
                        {t("archive")}
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<IconCopy size={16} aria-hidden />}
                      >
                        {t("duplicate")}
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                  <Tooltip
                    label={t("helpBody")}
                    events={{ hover: true, focus: true, touch: false }}
                  >
                    <ActionIcon variant="default" aria-label={t("help")}>
                      <IconHelp size={18} aria-hidden />
                    </ActionIcon>
                  </Tooltip>
                </>
              }
              footer={
                <Stepper active={1} size="xs">
                  <Stepper.Step label={t("prepare")} />
                  <Stepper.Step label={t("sections.review")} />
                  <Stepper.Step label={t("sections.rollout")} />
                </Stepper>
              }
            />
            <Alert
              icon={<IconSnowflake size={18} aria-hidden />}
              title={t("freezeTitle")}
            >
              {t("freezeBody")}
            </Alert>
            <Message tone="warning">{t("openChecks")}</Message>
            <SimpleGrid cols={{ base: 1, sm: 3 }}>
              <Card withBorder padding="md">
                <Group justify="space-between" align="flex-start">
                  <Statistic
                    label={t("openChanges")}
                    value={7}
                    locale={locale}
                    detail={t("sinceYesterday")}
                  />
                  <ThemeIcon variant="light" size="lg" radius="md">
                    <IconGitPullRequest size={18} aria-hidden />
                  </ThemeIcon>
                </Group>
              </Card>
              <Card withBorder padding="md">
                <Text c="dimmed">{t("coverage")}</Text>
                <RingProgress
                  sections={[{ value: 60, color: "blue" }]}
                  label={
                    <Text ta="center" size="sm">
                      60%
                    </Text>
                  }
                />
              </Card>
              <Card withBorder padding="md">
                <Group justify="space-between" mb="xs">
                  <Text c="dimmed">{t("checklist")}</Text>
                  <ThemeIcon variant="light" size="lg" radius="md" color="teal">
                    <IconListCheck size={18} aria-hidden />
                  </ThemeIcon>
                </Group>
                <Progress value={40} aria-label={t("checklist")} />
              </Card>
            </SimpleGrid>
            <Card withBorder padding="md">
              <EmptyState
                icon={<IconCircleCheck size={28} aria-hidden />}
                title={t("noIncidents")}
                description={t("noIncidentsHint")}
              >
                <EmptyState.Actions>
                  <Button variant="default" component="a" href="#changes">
                    {t("reviewQueue")}
                  </Button>
                </EmptyState.Actions>
              </EmptyState>
            </Card>
            <ChangesSection />
            <ReviewSection />
            <RolloutSection />
          </Stack>
        </Container>
        <BackTop label={t("backTop")} focusTargetId="main-content" />
      </AppShell.Main>
      <Modal
        opened={scheduleOpened}
        onClose={schedule.close}
        title={t("schedule")}
      >
        <Stack>
          <Text>{t("scheduleBody")}</Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={schedule.close}>
              {t("cancel")}
            </Button>
            <Button onClick={schedule.close}>{t("confirmSchedule")}</Button>
          </Group>
        </Stack>
      </Modal>
    </AppShell>
  );
}
