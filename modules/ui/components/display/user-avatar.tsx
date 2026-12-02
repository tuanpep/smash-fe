"use client";

import { Avatar } from "@mantine/core";

export interface UserAvatarProps {
  /** Already-safe display name (never an email local-part). */
  displayName: string;
  /** Initials derived from displayName only. */
  initials: string;
  avatarUrl?: string | null;
  size?: number | string;
  "data-testid"?: string;
  /** Accessible name; defaults to displayName. */
  alt?: string;
}

/**
 * Avatar that only ever shows a photo or initials from a safe display name.
 * Callers must not pass email-derived labels into displayName/initials/alt.
 */
export function UserAvatar({
  displayName,
  initials,
  avatarUrl = null,
  size = 56,
  "data-testid": dataTestId = "user-avatar",
  alt,
}: UserAvatarProps) {
  return (
    <Avatar
      src={avatarUrl || undefined}
      alt={alt ?? displayName}
      radius="xl"
      size={size}
      data-testid={dataTestId}
      data-display-name={displayName}
      data-initials={initials}
    >
      {initials}
    </Avatar>
  );
}
