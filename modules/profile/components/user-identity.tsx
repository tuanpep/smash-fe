"use client";

import { Group, Stack, Text } from "@mantine/core";

import { UserAvatar } from "@/modules/ui/components/display/user-avatar";

/**
 * Shared safe identity row for match cards and roster rows.
 * Never accepts an email — only a resolved display name and initials.
 */
export function MatchCardHost({
  displayName,
  initials,
  avatarUrl = null,
  hostedByLabel,
}: {
  displayName: string;
  initials: string;
  avatarUrl?: string | null;
  hostedByLabel: string;
}) {
  return (
    <Group gap="sm" data-testid="match-card-host" wrap="nowrap">
      <UserAvatar
        displayName={displayName}
        initials={initials}
        avatarUrl={avatarUrl}
        size={40}
        data-testid="match-card-avatar"
      />
      <Text size="sm" data-testid="match-card-host-name">
        {hostedByLabel}
      </Text>
    </Group>
  );
}

export function RosterRow({
  displayName,
  initials,
  avatarUrl = null,
}: {
  displayName: string;
  initials: string;
  avatarUrl?: string | null;
}) {
  return (
    <Group gap="sm" data-testid="roster-row" wrap="nowrap">
      <UserAvatar
        displayName={displayName}
        initials={initials}
        avatarUrl={avatarUrl}
        size={36}
        data-testid="roster-row-avatar"
      />
      <Stack gap={0}>
        <Text size="sm" data-testid="roster-row-name">
          {displayName}
        </Text>
      </Stack>
    </Group>
  );
}
