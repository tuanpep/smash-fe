"use client";

import { ActionIcon, Button, Stack, Text } from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import {
  IconBallTennis,
  IconCalendarEvent,
  IconPlus,
  IconSettings,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";

import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";

import { AppHeaderToolbar, AppSkipLink } from "./app-header";

import classes from "./app-frame.module.css";

type NavItem = {
  href: string;
  label: string;
  current: boolean;
  icon: ReactNode;
};

export function AppFrame({ children }: { children: ReactNode }) {
  const tApp = useTranslations("App");
  const tNav = useTranslations("App.nav");
  const tCommon = useTranslations("Common");
  const tFeed = useTranslations("Match.feed");
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  const [settingsOpen, settingsHandlers] = useDisclosure(false);
  const desktopNav = useMediaQuery("(min-width: 48em)", false, {
    getInitialValueInEffect: true,
  });
  const iconNav = useMediaQuery(
    "(min-width: 48em) and (max-width: 63.99em)",
    false,
    { getInitialValueInEffect: true },
  );

  const discoverCurrent =
    pathname === "/" ||
    (pathname.startsWith("/matches/") && pathname !== "/matches/new");

  const primaryLinks: NavItem[] = [
    {
      href: "/",
      label: tNav("discover"),
      current: discoverCurrent,
      icon: <IconBallTennis size={26} stroke={1.6} />,
    },
    {
      href: "/me/matches",
      label: tNav("myMatches"),
      current: pathname.startsWith("/me"),
      icon: <IconCalendarEvent size={26} stroke={1.6} />,
    },
    {
      href: "/people",
      label: tNav("community"),
      current: pathname.startsWith("/people"),
      icon: <IconUsers size={26} stroke={1.6} />,
    },
    {
      href: "/profile",
      label: tNav("profile"),
      current: pathname.startsWith("/profile"),
      icon: <IconUser size={26} stroke={1.6} />,
    },
  ];

  const bottomLinks: NavItem[] = [
    ...primaryLinks.slice(0, 2),
    {
      href: "/matches/new",
      label: tNav("create"),
      current: pathname === "/matches/new",
      icon: <IconPlus size={26} stroke={1.6} />,
    },
    ...primaryLinks.slice(2),
  ];

  const createCurrent = pathname === "/matches/new";

  const settingsTrigger = (
    <ActionIcon
      variant="default"
      size="lg"
      radius="xl"
      aria-label={tApp("settings")}
      onClick={settingsHandlers.open}
      data-testid="app-open-settings"
    >
      <IconSettings size={18} stroke={1.7} />
    </ActionIcon>
  );

  return (
    <div className={classes.root}>
      <AppSkipLink
        onClick={() => {
          mainRef.current?.focus();
        }}
      />

      <header className={classes["mobile-header"]}>
        <Text
          component="a"
          href="/"
          className={classes.brand}
          data-testid="app-brand"
        >
          {tCommon("logo")}
        </Text>
        {!desktopNav && settingsTrigger}
      </header>

      <div className={classes.layout}>
        <aside className={classes.left} aria-label={tApp("menu")}>
          <Text
            component="a"
            href="/"
            className={classes["brand-link"]}
            aria-label={tCommon("logo")}
            data-testid="app-brand-sidebar"
          >
            <span className={classes["brand-mark"]} aria-hidden>
              <IconBallTennis size={28} stroke={1.7} />
            </span>
            <span className={classes["brand-word"]}>{tCommon("logo")}</span>
          </Text>

          <nav className={classes.nav}>
            {primaryLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={classes["nav-item"]}
                aria-current={link.current ? "page" : undefined}
              >
                <span className={classes["nav-icon"]} aria-hidden>
                  {link.icon}
                </span>
                <span className={classes["nav-label"]}>{link.label}</span>
              </a>
            ))}
          </nav>

          <Button
            component="a"
            href="/matches/new"
            className={classes.create}
            data-active={createCurrent || undefined}
            radius="xl"
            size="md"
            fullWidth
            leftSection={
              iconNav ? undefined : <IconPlus size={18} stroke={2} />
            }
            aria-label={tFeed("create")}
            aria-current={createCurrent ? "page" : undefined}
          >
            {iconNav ? <IconPlus size={20} stroke={2} /> : tFeed("create")}
          </Button>

          {desktopNav && (
            <div className={classes.settings}>{settingsTrigger}</div>
          )}
        </aside>

        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className={`${classes.center} ${classes["skip-target"]}`}
        >
          {children}
        </main>
      </div>

      <nav className={classes.bottom} aria-label={tApp("menu")}>
        {bottomLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={classes.tab}
            aria-current={link.current ? "page" : undefined}
          >
            {link.icon}
            {link.label}
          </a>
        ))}
      </nav>

      <BottomSheet
        opened={settingsOpen}
        onClose={settingsHandlers.close}
        title={tApp("settings")}
        closeLabel={tCommon("close")}
        data-testid="app-settings-sheet"
      >
        <Stack gap="md">
          <AppHeaderToolbar />
        </Stack>
      </BottomSheet>
    </div>
  );
}
