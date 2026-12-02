"use client";

import { Button, FileButton, Stack, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { UserAvatar } from "@/modules/ui/components/display/user-avatar";

import { AVATAR_MAX_BYTES, type ProfileClient } from "../lib/client";
import type { AvatarUploadState } from "../lib/types";

export function AvatarField({
  displayName,
  initials,
  avatarUrl,
  client,
  onUploaded,
}: {
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  client: ProfileClient;
  onUploaded: (avatarUrl: string) => void;
}) {
  const t = useTranslations("Profile");
  const resetRef = useRef<() => void>(null);
  const [state, setState] = useState<AvatarUploadState>("idle");
  const [error, setError] = useState<"too_large" | "failed" | null>(null);

  async function handleFile(file: File | null) {
    if (!file) return;
    setError(null);

    if (file.size > AVATAR_MAX_BYTES) {
      setState("failed");
      setError("too_large");
      resetRef.current?.();
      return;
    }

    setState("uploading");
    const result = await client.uploadAvatar(file);
    if (!result.ok) {
      setState("failed");
      setError(result.error);
      resetRef.current?.();
      return;
    }

    setState("saved");
    onUploaded(result.avatarUrl);
    resetRef.current?.();
  }

  const statusMessage =
    state === "uploading"
      ? t("avatarUploading")
      : state === "saved"
        ? t("saved")
        : error === "too_large"
          ? t("avatarTooLarge")
          : error === "failed"
            ? t("avatarFailed")
            : null;

  return (
    <Stack gap="sm" data-testid="profile-avatar-field">
      <UserAvatar
        displayName={displayName}
        initials={initials}
        avatarUrl={avatarUrl}
        size={72}
        alt={t("avatarPreview", { name: displayName })}
        data-testid="profile-avatar"
      />
      <FileButton
        resetRef={resetRef}
        onChange={handleFile}
        accept="image/png,image/jpeg,image/webp"
      >
        {(props) => (
          <Button
            {...props}
            variant="light"
            loading={state === "uploading"}
            disabled={state === "uploading"}
            style={{ minHeight: 44 }}
            data-testid="profile-avatar-upload"
          >
            {avatarUrl ? t("avatarChange") : t("avatarAdd")}
          </Button>
        )}
      </FileButton>
      {statusMessage && (
        <Text
          size="sm"
          c={error || state === "saved" ? undefined : "dimmed"}
          style={
            error
              ? { color: "var(--mantine-color-error)" }
              : state === "saved"
                ? { color: "var(--mantine-color-success)" }
                : undefined
          }
          role={error ? "alert" : undefined}
          data-testid={`profile-avatar-state-${state === "idle" ? "message" : state}`}
        >
          {statusMessage}
        </Text>
      )}
    </Stack>
  );
}
