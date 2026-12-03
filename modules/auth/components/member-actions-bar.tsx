"use client";

import { Button, Group, Stack } from "@mantine/core";
import { useTranslations } from "next-intl";

import { canPerformMemberActions } from "../lib/capabilities";
import type { AuthUser } from "../client";

import classes from "./member-actions-bar.module.css";

/**
 * Join / host / follow for an active account. Inactive accounts stay disabled.
 */
export function MemberActionsBar({
  user,
}: {
  user: AuthUser | null | undefined;
}) {
  const tMatch = useTranslations("Match.detail");
  const tPrompt = useTranslations("Prompt.host");
  const allowed = canPerformMemberActions(user);

  return (
    <Stack gap="sm" data-testid="member-actions-bar">
      <Group grow preventGrowOverflow={false} wrap="wrap">
        <Button
          {...(allowed
            ? { component: "a" as const, href: "/matches/m-q1-tonight" }
            : { disabled: true, "aria-disabled": true })}
          className={classes.button}
          data-testid="member-action-join"
        >
          {allowed ? tMatch("join") : tMatch("verifyToJoin")}
        </Button>
        <Button
          {...(allowed
            ? { component: "a" as const, href: "/" }
            : { disabled: true, "aria-disabled": true })}
          variant="default"
          className={classes.button}
          data-testid="member-action-host"
        >
          {tPrompt("continue")}
        </Button>
        <Button
          {...(allowed
            ? { component: "a" as const, href: "/matches/m-q1-tonight" }
            : { disabled: true, "aria-disabled": true })}
          variant="default"
          className={classes.button}
          data-testid="member-action-follow"
        >
          {tMatch("follow")}
        </Button>
      </Group>
    </Stack>
  );
}
