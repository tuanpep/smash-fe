"use client";

import { Button, Group, Stack } from "@mantine/core";
import { useTranslations } from "next-intl";

import { canPerformMemberActions } from "../lib/capabilities";
import type { AuthUser } from "../client";

import classes from "./member-actions-bar.module.css";

/**
 * Join / host / follow controls gated by inactive-account rules (FE-13).
 * Used on verify/inactive surfaces until match detail (FE-31) exists.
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
          disabled={!allowed}
          className={classes.button}
          data-testid="member-action-join"
          aria-disabled={!allowed}
        >
          {allowed ? tMatch("join") : tMatch("verifyToJoin")}
        </Button>
        <Button
          disabled={!allowed}
          variant="default"
          className={classes.button}
          data-testid="member-action-host"
          aria-disabled={!allowed}
        >
          {tPrompt("continue")}
        </Button>
        <Button
          disabled={!allowed}
          variant="default"
          className={classes.button}
          data-testid="member-action-follow"
          aria-disabled={!allowed}
        >
          {tMatch("follow")}
        </Button>
      </Group>
    </Stack>
  );
}
