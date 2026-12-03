"use client";

import { Paper } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";

import { useReputationClient } from "../reputation-client-context";

import { ReputationBlock } from "./reputation-summary";

export function ProfileReputation({ userId }: { userId: string }) {
  const reputationClient = useReputationClient();
  const reputationQuery = useQuery({
    queryKey: ["reputation", userId],
    queryFn: () => reputationClient.getReputation(userId),
    enabled: Boolean(userId),
  });

  if (!reputationQuery.data) {
    return null;
  }

  return (
    <Paper withBorder radius="md" p="md">
      <ReputationBlock
        reliability={reputationQuery.data.reliability}
        rating={reputationQuery.data.rating}
      />
    </Paper>
  );
}
