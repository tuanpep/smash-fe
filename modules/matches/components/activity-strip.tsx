"use client";

import { Group, Stack, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { IconBallTennis, IconUserPlus, IconUsers } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { useMatchClient } from "../match-client-context";
import type { ActivityItem } from "../lib/activity";

import classes from "./match-card.module.css";

function activityIcon(kind: ActivityItem["kind"]) {
  if (kind === "hosted") return <IconBallTennis size={16} stroke={1.7} />;
  if (kind === "joined") return <IconUsers size={16} stroke={1.7} />;
  return <IconUserPlus size={16} stroke={1.7} />;
}

function activityColor(kind: ActivityItem["kind"]) {
  if (kind === "hosted") return "blue";
  if (kind === "joined") return "teal";
  return "violet";
}

export function ActivityStrip({ emptyLabel }: { emptyLabel?: string }) {
  const t = useTranslations("Activity");
  const client = useMatchClient();
  const query = useQuery({
    queryKey: ["activity"],
    queryFn: () => client.listActivity(),
  });

  if (query.isPending) {
    return null;
  }

  if (!query.data?.length) {
    return emptyLabel ? (
      <Text size="sm" c="dimmed" data-testid="activity-strip-empty">
        {emptyLabel}
      </Text>
    ) : null;
  }

  return (
    <Stack gap={0} data-testid="activity-strip">
      {query.data.map((item) => (
        <UnstyledButton
          key={item.id}
          component="div"
          className={classes.post}
          style={{ cursor: "default" }}
        >
          <Group align="flex-start" wrap="nowrap" gap="sm">
            <ThemeIcon
              variant="light"
              color={activityColor(item.kind)}
              size={40}
              radius="xl"
              aria-hidden
            >
              {activityIcon(item.kind)}
            </ThemeIcon>
            <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
              <Text size="sm" lineClamp={2}>
                {item.kind === "hosted"
                  ? t("hosted", { name: item.name, venue: item.venue ?? "" })
                  : item.kind === "joined"
                    ? t("joined", { name: item.name, venue: item.venue ?? "" })
                    : t("followed", { name: item.name })}
              </Text>
              <Text size="xs" className={classes.meta}>
                {new Date(item.at).toLocaleString()}
              </Text>
            </Stack>
          </Group>
        </UnstyledButton>
      ))}
    </Stack>
  );
}
