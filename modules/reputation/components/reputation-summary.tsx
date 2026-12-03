"use client";

import { Group, Stack, Text } from "@mantine/core";
import { useTranslations } from "next-intl";

import { formatTagRate } from "../lib/summary";
import type { PublicRatingSummary, ReliabilityCounts } from "../lib/types";

export function ReliabilityRow({
  reliability,
}: {
  reliability: ReliabilityCounts;
}) {
  const t = useTranslations("Reputation.reliability");
  return (
    <Group gap="md" wrap="wrap" data-testid="reliability-counts">
      <Text size="sm" data-testid="reliability-attended">
        {t("attended", { count: reliability.attended })}
      </Text>
      <Text size="sm" c="dimmed" data-testid="reliability-absent">
        {t("absent", { count: reliability.absent })}
      </Text>
      <Text size="sm" c="dimmed" data-testid="reliability-late">
        {t("lateCancels", { count: reliability.lateCancels })}
      </Text>
    </Group>
  );
}

export function RatingSummaryRow({ rating }: { rating: PublicRatingSummary }) {
  const t = useTranslations("Reputation.rating");

  if (rating.status === "insufficient") {
    return (
      <Text size="sm" c="dimmed" data-testid="rating-insufficient">
        {t("insufficient")}
      </Text>
    );
  }

  const { rates } = rating;
  const parts: string[] = [];
  if (rates.onTime) {
    parts.push(t("onTime", { rate: formatTagRate(rates.onTime) }));
  }
  if (rates.courtAsPosted) {
    parts.push(
      t("courtAsPosted", { rate: formatTagRate(rates.courtAsPosted) }),
    );
  }
  if (rates.fair) {
    parts.push(t("fair", { rate: formatTagRate(rates.fair) }));
  }

  return (
    <Text size="sm" data-testid="rating-summary">
      {parts.join(" · ")}
    </Text>
  );
}

export function ReputationBlock({
  reliability,
  rating,
  title,
}: {
  reliability: ReliabilityCounts;
  rating: PublicRatingSummary;
  title?: string;
}) {
  const t = useTranslations("Reputation");
  return (
    <Stack gap="xs" data-testid="reputation-block">
      <Text fw={500}>{title ?? t("title")}</Text>
      <ReliabilityRow reliability={reliability} />
      <RatingSummaryRow rating={rating} />
    </Stack>
  );
}
