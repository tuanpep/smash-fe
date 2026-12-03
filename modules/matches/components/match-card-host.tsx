"use client";

import { Group, Text } from "@mantine/core";

import { UserAvatar } from "@/modules/ui/components/display/user-avatar";

/**
 * Safe host identity row for match cards.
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
