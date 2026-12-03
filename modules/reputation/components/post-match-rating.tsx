"use client";

import { Button, Paper, Stack, Text } from "@mantine/core";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { hostRatingPromptFor, type RatingMatchSlice } from "../lib/eligibility";
import type { HostConductTags } from "../lib/types";
import { useReputationClient } from "../reputation-client-context";

import { RatingSheet } from "./rating-sheet";

export function PostMatchRating({
  match,
  now,
  meUserId,
}: {
  match: RatingMatchSlice;
  now: number;
  meUserId: string | null;
}) {
  const t = useTranslations("Reputation.prompt");
  const tSheet = useTranslations("Reputation.sheet");
  const reputation = useReputationClient();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const prompt = useMemo(() => {
    if (dismissed || !meUserId) {
      return null;
    }
    return hostRatingPromptFor(match, {
      meUserId,
      alreadyRated: reputation.hasRatedHost(match.id, meUserId),
      skipped: reputation.hasSkippedHost(match.id, meUserId),
      now,
    });
  }, [dismissed, match, meUserId, now, reputation]);

  if (!prompt) {
    return null;
  }

  const active = prompt;

  async function submit(tags: HostConductTags) {
    if (!meUserId) return;
    setSaving(true);
    setError(null);
    try {
      await reputation.submitHostRating({
        matchId: active.matchId,
        raterId: meUserId,
        hostId: active.hostId,
        tags,
      });
      await queryClient.invalidateQueries({
        queryKey: ["reputation", active.hostId],
      });
      setOpen(false);
      setDismissed(true);
    } catch {
      setError(tSheet("error"));
    } finally {
      setSaving(false);
    }
  }

  async function skip() {
    if (!meUserId) return;
    setSaving(true);
    setError(null);
    try {
      await reputation.skipHostRating(active.matchId, meUserId);
      setOpen(false);
      setDismissed(true);
    } catch {
      setError(tSheet("error"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Paper withBorder radius="md" p="md" data-testid="post-match-rating">
        <Stack gap="sm">
          <Text fw={600}>{t("title")}</Text>
          <Text size="sm" c="dimmed">
            {t("body", { host: active.hostName })}
          </Text>
          <Button
            data-testid="post-match-rating-open"
            onClick={() => setOpen(true)}
            styles={{
              root: { minHeight: "var(--smash-control-height-touch)" },
            }}
          >
            {t("cta")}
          </Button>
        </Stack>
      </Paper>

      <RatingSheet
        opened={open}
        onClose={() => setOpen(false)}
        hostName={active.hostName}
        venue={active.venue}
        saving={saving}
        error={error}
        onSubmit={(tags) => {
          void submit(tags);
        }}
        onSkip={() => {
          void skip();
        }}
      />
    </>
  );
}
