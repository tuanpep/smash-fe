"use client";

import {
  Accordion,
  Autocomplete,
  Button,
  Cascader,
  Checkbox,
  Combobox,
  ComboboxChevron,
  DataList,
  Divider,
  Group,
  Input,
  MultiSelect,
  NativeSelect,
  Notification,
  Overlay,
  Paper,
  Popover,
  Radio,
  RangeSlider,
  Select,
  SimpleGrid,
  Skeleton,
  Slider,
  Stack,
  Switch,
  Table,
  Tabs,
  TagsInput,
  Text,
  Timeline,
  Title,
  TreeSelect,
  useCombobox,
} from "@mantine/core";
import {
  IconChartBar,
  IconCircleCheck,
  IconDeviceFloppy,
  IconEye,
  IconGitBranch,
  IconNotes,
  IconRocket,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Watermark } from "@/modules/ui/components/display/watermark";
import { Result } from "@/modules/ui/components/feedback/result";
import { Upload } from "@/modules/ui/components/inputs/upload";

import { people, statuses } from "../lib/fixtures";

function AssigneeField() {
  const t = useTranslations("Release");
  const store = useCombobox();
  const [value, setValue] = useState<string | null>(null);

  return (
    <Combobox
      store={store}
      onOptionSubmit={(option) => {
        setValue(option);
        store.closeDropdown();
      }}
    >
      <Combobox.Target>
        <Input
          component="button"
          type="button"
          pointer
          aria-label={t("assignee")}
          rightSection={<ComboboxChevron />}
          onClick={() => store.toggleDropdown()}
        >
          {value ?? t("unassigned")}
        </Input>
      </Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Options>
          {people.map((person) => (
            <Combobox.Option key={person.value} value={person.label}>
              {person.label}
            </Combobox.Option>
          ))}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}

export function RolloutSection() {
  const t = useTranslations("Release");
  const [revealed, setRevealed] = useState(false);
  const services = [
    {
      value: "billing",
      label: t("billing"),
      children: [
        { value: "payments", label: t("payments") },
        { value: "invoices", label: t("invoices") },
      ],
    },
  ];
  const statusOptions = statuses.map((value) => ({
    value,
    label: t(`status.${value}`),
  }));

  return (
    <Stack id="rollout" component="section" gap="md">
      <Title order={2}>{t("sections.rollout")}</Title>
      <Notification
        title={t("savedTitle")}
        withCloseButton={false}
        icon={<IconDeviceFloppy size={18} aria-hidden />}
      >
        {t("savedBody")}
      </Notification>
      <Result
        status="success"
        title={t("canaryTitle")}
        description={t("canaryBody")}
        actions={<Button variant="default">{t("continue")}</Button>}
      />
      <Timeline active={2} bulletSize={28} lineWidth={2}>
        <Timeline.Item
          bullet={<IconGitBranch size={14} aria-hidden />}
          title={t("timelineCreated")}
        />
        <Timeline.Item
          bullet={<IconEye size={14} aria-hidden />}
          title={t("timelineReviewed")}
        />
        <Timeline.Item
          bullet={<IconRocket size={14} aria-hidden />}
          title={t("timelineCanary")}
        />
      </Timeline>
      <Accordion>
        <Accordion.Item value="notes">
          <Accordion.Control>{t("accordion")}</Accordion.Control>
          <Accordion.Panel>{t("accordionBody")}</Accordion.Panel>
        </Accordion.Item>
      </Accordion>
      <DataList>
        <DataList.Item>
          <DataList.ItemLabel>{t("versionLabel")}</DataList.ItemLabel>
          <DataList.ItemValue>{t("version")}</DataList.ItemValue>
        </DataList.Item>
        <DataList.Item>
          <DataList.ItemLabel>{t("window")}</DataList.ItemLabel>
          <DataList.ItemValue>{t("windowValue")}</DataList.ItemValue>
        </DataList.Item>
      </DataList>
      <Watermark text={t("product")}>
        <Paper pos="relative" withBorder p="md" mih={96}>
          <Text>{t("manifest")}</Text>
          {!revealed && <Overlay color="#000" backgroundOpacity={0.45} />}
        </Paper>
      </Watermark>
      <Switch
        label={t("reveal")}
        checked={revealed}
        onChange={(event) => setRevealed(event.currentTarget.checked)}
      />
      <Stack gap="xs">
        <Text c="dimmed" size="sm">
          {t("localOnly")}
        </Text>
        <Upload
          label={t("upload")}
          labels={{
            cancel: t("cancel"),
            remove: t("removeFile"),
            retry: t("retry"),
            progress: (name) => t("progress", { name }),
            status: {
              uploading: t("uploading"),
              success: t("complete"),
              error: t("failed"),
              cancelled: t("cancelled"),
            },
          }}
          onUpload={async (_file, { signal, onProgress }) => {
            signal.throwIfAborted();
            onProgress(100);
          }}
        />
      </Stack>
      <Tabs defaultValue="notes">
        <Tabs.List>
          <Tabs.Tab
            value="notes"
            leftSection={<IconNotes size={16} aria-hidden />}
          >
            {t("notes")}
          </Tabs.Tab>
          <Tabs.Tab
            value="metrics"
            leftSection={<IconChartBar size={16} aria-hidden />}
          >
            {t("metrics")}
          </Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="notes" pt="sm">
          {t("notesBody")}
        </Tabs.Panel>
        <Tabs.Panel value="metrics" pt="sm">
          {t("metricsBody")}
        </Tabs.Panel>
      </Tabs>
      <Stack gap="xs">
        <Text size="sm">{t("log")}</Text>
        <Skeleton height={12} />
        <Skeleton height={12} width="70%" />
      </Stack>
      <Divider label={t("settings")} />
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <Select
          label={t("statusLabel")}
          searchable
          data={statusOptions}
          nothingFoundMessage={t("nothingFound")}
        />
        <MultiSelect
          label={t("audiences")}
          searchable
          data={[
            { value: "customers", label: t("customers") },
            { value: "operators", label: t("operators") },
          ]}
          nothingFoundMessage={t("nothingFound")}
        />
        <Autocomplete
          label={t("owner")}
          data={people.map((person) => person.label)}
        />
        <NativeSelect label={t("cluster")} data={statusOptions} />
        <Cascader label={t("region")} data={services} withColumns={false} />
        <TreeSelect label={t("serviceLabel")} data={services} />
        <TagsInput
          label={t("tags")}
          defaultValue={[t("billing")]}
          data={[t("billing"), t("design"), t("code")]}
        />
        <Input aria-label={t("codename")} placeholder={t("codename")} />
        <AssigneeField />
      </SimpleGrid>
      <Slider
        aria-label={t("rolloutPercent")}
        defaultValue={10}
        label={(value) => `${value}%`}
      />
      <Group justify="space-between">
        <Text size="sm">{t("maintenance")}</Text>
        <Popover>
          <Popover.Target>
            <Button variant="subtle" size="xs">
              {t("window")}
            </Button>
          </Popover.Target>
          <Popover.Dropdown>{t("windowValue")}</Popover.Dropdown>
        </Popover>
      </Group>
      <RangeSlider
        aria-label={t("maintenance")}
        min={0}
        max={24}
        defaultValue={[18, 20]}
      />
      <Stack role="group" aria-label={t("channel")}>
        <Radio label={t("stable")} name="release-channel" defaultChecked />
        <Radio
          label={t("canary")}
          name="release-channel"
          size="md"
          description={t("canaryHint")}
        />
        <Radio
          label={t("internal")}
          name="release-channel"
          size="xs"
          disabled
        />
      </Stack>
      <Stack role="group" aria-label={t("checks")}>
        <Checkbox label={t("notesReviewed")} defaultChecked />
        <Checkbox label={t("notify")} size="md" description={t("notifyHint")} />
        <Checkbox label={t("rollback")} size="xs" disabled />
      </Stack>
      <Switch label={t("hold")} defaultChecked />
      <Table.ScrollContainer minWidth={280}>
        <Table aria-label={t("environments")}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t("cluster")}</Table.Th>
              <Table.Th>{t("statusLabel")}</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            <Table.Tr>
              <Table.Td>{t("production")}</Table.Td>
              <Table.Td>
                <Group gap={6} wrap="nowrap">
                  <IconCircleCheck size={14} aria-hidden />
                  {t("healthy")}
                </Group>
              </Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td>{t("staging")}</Table.Td>
              <Table.Td>
                <Group gap={6} wrap="nowrap">
                  <IconCircleCheck size={14} aria-hidden />
                  {t("healthy")}
                </Group>
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Stack>
  );
}
