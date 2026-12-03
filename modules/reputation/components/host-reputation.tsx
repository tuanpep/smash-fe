"use client";

import { Stack } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";

import { useReputationClient } from "../reputation-client-context";

import { ReputationChips } from "./reputation-chips";

export function HostReputation({ hostId }: { hostId: string }) {
  const reputationClient = useReputationClient();
  const hostReputationQuery = useQuery({
    queryKey: ["reputation", hostId],
    queryFn: () => reputationClient.getReputation(hostId),
    enabled: Boolean(hostId),
  });

  if (!hostReputationQuery.data) {
    return null;
  }

  return (
    <Stack gap={4} data-testid="host-reputation">
      <ReputationChips
        reliability={hostReputationQuery.data.reliability}
        rating={hostReputationQuery.data.rating}
      />
    </Stack>
  );
}
