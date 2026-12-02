"use client";

import {
  Badge,
  Button,
  Drawer,
  Group,
  Pill,
  SegmentedControl,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  IconBan,
  IconCircleCheck,
  IconEye,
  IconList,
  IconPencil,
  IconShieldX,
  IconX,
} from "@tabler/icons-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { DataTable } from "@/modules/ui/components/display/data-table";

import { changes } from "../lib/fixtures";

const badgeColor = {
  published: "blue",
  review: "orange",
  draft: "gray",
  blocked: "red",
} as const;

const statusIcon = {
  published: IconCircleCheck,
  review: IconEye,
  draft: IconPencil,
  blocked: IconBan,
} as const;

export function ChangesSection() {
  const t = useTranslations("Release");
  const locale = useLocale();
  const [view, setView] = useState("all");
  const [selected, setSelected] = useState<(typeof changes)[number] | null>(
    null,
  );
  const [open, setOpen] = useState(false);
  const SelectedStatusIcon = selected ? statusIcon[selected.status] : null;
  const rows = changes
    .filter((row) => view === "all" || row.status === "blocked")
    .map((row) => ({
      ...row,
      title: t(`items.${row.id}`),
      statusLabel: t(`status.${row.status}`),
      tagLabel: t(row.tag),
    }));

  return (
    <Stack id="changes" component="section" gap="md">
      <Group justify="space-between" align="flex-end">
        <Title id="changes-heading" order={2}>
          {t("sections.changes")}
        </Title>
        <SegmentedControl
          aria-label={t("view")}
          value={view}
          onChange={setView}
          data={[
            {
              value: "all",
              label: (
                <Group gap={6} wrap="nowrap">
                  <IconList size={14} aria-hidden />
                  {t("all")}
                </Group>
              ),
            },
            {
              value: "blocked",
              label: (
                <Group gap={6} wrap="nowrap">
                  <IconShieldX size={14} aria-hidden />
                  {t("blocked")}
                </Group>
              ),
            },
          ]}
        />
      </Group>
      <DataTable
        data={rows}
        rowKey={(row) => row.id}
        label={t("changes")}
        filterLabel={t("searchChanges")}
        selectRowLabel={(row) => t("selectChange", { name: row.title })}
        selectPageLabel={t("selectPage")}
        pageSize={5}
        emptyText={t("emptyChanges")}
        columns={[
          {
            id: "title",
            header: t("change"),
            render: (row) => (
              <Button
                variant="subtle"
                size="compact-sm"
                aria-label={t("openChange", { name: row.title })}
                onClick={() => {
                  const item = changes.find((entry) => entry.id === row.id);
                  if (!item) return;
                  setSelected(item);
                  setOpen(true);
                }}
              >
                {row.title}
              </Button>
            ),
            filterValue: (row) => `${row.title} ${row.owner}`,
            compare: (a, b) => a.title.localeCompare(b.title, locale),
          },
          {
            id: "owner",
            header: t("owner"),
            render: (row) => row.owner,
            filterValue: (row) => row.owner,
          },
          {
            id: "status",
            header: t("statusLabel"),
            render: (row) => {
              const StatusIcon = statusIcon[row.status];
              return (
                <Badge
                  color={badgeColor[row.status]}
                  leftSection={<StatusIcon size={12} aria-hidden />}
                >
                  {row.statusLabel}
                </Badge>
              );
            },
          },
          {
            id: "tag",
            header: t("tags"),
            render: (row) => <Pill>{row.tagLabel}</Pill>,
          },
        ]}
      />
      <Drawer
        opened={open}
        onClose={() => setOpen(false)}
        title={selected ? t(`items.${selected.id}`) : t("sections.changes")}
      >
        {selected && (
          <Stack gap="sm">
            <Text>{selected.owner}</Text>
            <Badge
              color={badgeColor[selected.status]}
              leftSection={
                SelectedStatusIcon && (
                  <SelectedStatusIcon size={12} aria-hidden />
                )
              }
            >
              {t(`status.${selected.status}`)}
            </Badge>
            <Button
              variant="default"
              leftSection={<IconX size={16} aria-hidden />}
              onClick={() => setOpen(false)}
            >
              {t("close")}
            </Button>
          </Stack>
        )}
      </Drawer>
    </Stack>
  );
}
