"use client";

import { Badge, Group, Text } from "@mantine/core";
import { useTranslations } from "next-intl";

import { formatTagRate } from "../lib/summary";
import type { PublicRatingSummary, ReliabilityCounts } from "../lib/types";

/** Compact social-proof chips for host strips and public profiles. */
export function ReputationChips({
  reliability,
  rating,
}: {
  reliability: ReliabilityCounts;
  rating: PublicRatingSummary;
}) {
  const tRel = useTranslations("Reputation.reliability");
  const tRate = useTranslations("Reputation.rating");

  return (
    <Group gap="xs" wrap="wrap" data-testid="reputation-chips">
      <Badge variant="light" color="green">
        {tRel("attended", { count: reliability.attended })}
      </Badge>
      {reliability.absent > 0 && (
        <Badge variant="light" color="gray">
          {tRel("absent", { count: reliability.absent })}
        </Badge>
      )}
      {rating.status === "insufficient" ? (
        <Text size="xs" c="dimmed">
          {tRate("insufficient")}
        </Text>
      ) : (
        <>
          {rating.rates.onTime != null && (
            <Badge variant="outline">
              {tRate("onTime", { rate: formatTagRate(rating.rates.onTime) })}
            </Badge>
          )}
          {rating.rates.courtAsPosted != null && (
            <Badge variant="outline">
              {tRate("courtAsPosted", {
                rate: formatTagRate(rating.rates.courtAsPosted),
              })}
            </Badge>
          )}
          {rating.rates.fair != null && (
            <Badge variant="outline">
              {tRate("fair", { rate: formatTagRate(rating.rates.fair) })}
            </Badge>
          )}
        </>
      )}
    </Group>
  );
}
