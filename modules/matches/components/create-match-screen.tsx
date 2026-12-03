"use client";

import {
  Button,
  Checkbox,
  Group,
  NumberInput,
  Select,
  Stack,
  Stepper,
  Text,
  Textarea,
  TextInput,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import {
  IconCalendarEvent,
  IconClock,
  IconCoin,
  IconMapPin,
  IconTrophy,
  IconUsers,
} from "@tabler/icons-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { z } from "zod/v4";

import { AREA_OPTIONS } from "@/lib/areas";
import { BrowsePage } from "@/modules/ui/components/layout/browse-page";
import { initialsFromDisplayName } from "@/lib/display-name";
import { levelOrder, type LevelId } from "@/lib/theme/smash-tokens";

import { useMatchClient } from "../match-client-context";
import type { MatchDay } from "../lib/types";

const dayValues = ["tonight", "tomorrow", "sat"] as const;

export function CreateMatchScreen() {
  const t = useTranslations("CreateMatch");
  const tLevel = useTranslations("Level.label");
  const tDay = useTranslations("Match.day");
  const locale = useLocale();
  const router = useRouter();
  const client = useMatchClient();
  const [active, setActive] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const levelData = useMemo(
    () => [
      { value: "", label: "—" },
      ...levelOrder.map((id) => ({ value: id, label: tLevel(id) })),
    ],
    [tLevel],
  );

  const areaData = AREA_OPTIONS.map((option) => ({
    value: option.code,
    label: locale.startsWith("vi") ? option.nameVi : option.nameEn,
  }));

  const form = useForm({
    initialValues: {
      venue: "",
      areaCode: areaData[0]?.value ?? "hcm-q1",
      day: "tonight" as MatchDay,
      start: "19:00",
      end: "21:00",
      levelMin: "" as string,
      levelMax: "" as string,
      spotsTotal: 8,
      priceAmount: "",
      guestOk: true,
      note: "",
    },
    validate: (values) => {
      const schema = z.object({
        venue: z.string().trim().min(1),
        areaCode: z.string().min(1),
        spotsTotal: z.number().int().min(2).max(32),
        priceAmount: z.string().trim().min(1),
      });
      const result = schema.safeParse(values);
      if (result.success) return {};
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key === "venue") fieldErrors.venue = t("venueRequired");
        if (key === "areaCode") fieldErrors.areaCode = t("areaRequired");
        if (key === "spotsTotal") fieldErrors.spotsTotal = t("spotsRequired");
        if (key === "priceAmount") fieldErrors.priceAmount = t("spotsRequired");
      }
      return fieldErrors;
    },
  });

  async function publish() {
    const validation = form.validate();
    if (validation.hasErrors) {
      setActive(0);
      return;
    }
    setPublishing(true);
    setError(null);
    try {
      const values = form.values;
      const match = await client.createMatch(
        {
          venue: values.venue.trim(),
          areaCode: values.areaCode,
          day: values.day,
          start: values.start,
          end: values.end,
          priceAmount: values.priceAmount.trim(),
          spotsTotal: values.spotsTotal,
          levelMin: (values.levelMin || null) as LevelId | null,
          levelMax: (values.levelMax || null) as LevelId | null,
          note: values.note.trim() || null,
          guestOk: values.guestOk,
        },
        {
          id: "host-me",
          name: "Minh Anh",
          initials: initialsFromDisplayName("Minh Anh"),
        },
      );
      router.push(`/matches/${match.id}`);
    } catch {
      setError(t("publishError"));
    } finally {
      setPublishing(false);
    }
  }

  return (
    <BrowsePage data-testid="create-match">
      <Title order={1}>{t("title")}</Title>
      <Stepper
        active={active}
        onStepClick={setActive}
        allowNextStepsSelect={false}
      >
        <Stepper.Step label={t("steps.when")}>
          <Stack gap="md" mt="md">
            <TextInput
              label={t("venueLabel")}
              placeholder={t("venuePlaceholder")}
              leftSection={<IconMapPin size={14} stroke={1.7} aria-hidden />}
              {...form.getInputProps("venue")}
              data-testid="create-venue"
            />
            <Select
              label={t("areaLabel")}
              data={areaData}
              allowDeselect={false}
              leftSection={<IconMapPin size={14} stroke={1.7} aria-hidden />}
              {...form.getInputProps("areaCode")}
            />
            <Select
              label={t("dayLabel")}
              data={dayValues.map((day) => ({
                value: day,
                label: tDay(day),
              }))}
              allowDeselect={false}
              leftSection={
                <IconCalendarEvent size={14} stroke={1.7} aria-hidden />
              }
              {...form.getInputProps("day")}
            />
            <Group grow>
              <TextInput
                label={t("startLabel")}
                leftSection={<IconClock size={14} stroke={1.7} aria-hidden />}
                {...form.getInputProps("start")}
              />
              <TextInput
                label={t("endLabel")}
                leftSection={<IconClock size={14} stroke={1.7} aria-hidden />}
                {...form.getInputProps("end")}
              />
            </Group>
            <Button onClick={() => setActive(1)}>{t("next")}</Button>
          </Stack>
        </Stepper.Step>
        <Stepper.Step label={t("steps.details")}>
          <Stack gap="md" mt="md">
            <Group grow>
              <Select
                label={t("levelMinLabel")}
                data={levelData}
                leftSection={<IconTrophy size={14} stroke={1.7} aria-hidden />}
                {...form.getInputProps("levelMin")}
              />
              <Select
                label={t("levelMaxLabel")}
                data={levelData}
                leftSection={<IconTrophy size={14} stroke={1.7} aria-hidden />}
                {...form.getInputProps("levelMax")}
              />
            </Group>
            <NumberInput
              label={t("spotsLabel")}
              min={2}
              max={32}
              leftSection={<IconUsers size={14} stroke={1.7} aria-hidden />}
              {...form.getInputProps("spotsTotal")}
            />
            <TextInput
              label={t("priceLabel")}
              placeholder={t("pricePlaceholder")}
              leftSection={<IconCoin size={14} stroke={1.7} aria-hidden />}
              {...form.getInputProps("priceAmount")}
            />
            <Checkbox
              label={t("guestOkLabel")}
              {...form.getInputProps("guestOk", { type: "checkbox" })}
            />
            <Group>
              <Button variant="default" onClick={() => setActive(0)}>
                {t("back")}
              </Button>
              <Button onClick={() => setActive(2)}>{t("next")}</Button>
            </Group>
          </Stack>
        </Stepper.Step>
        <Stepper.Step label={t("steps.notes")}>
          <Stack gap="md" mt="md">
            <Textarea
              label={t("noteLabel")}
              placeholder={t("notePlaceholder")}
              minRows={3}
              {...form.getInputProps("note")}
            />
            <Group>
              <Button variant="default" onClick={() => setActive(1)}>
                {t("back")}
              </Button>
              <Button onClick={() => setActive(3)}>{t("next")}</Button>
            </Group>
          </Stack>
        </Stepper.Step>
        <Stepper.Step label={t("steps.review")}>
          <Stack gap="sm" mt="md">
            <Text>
              <Text span fw={600}>
                {t("reviewVenue")}:{" "}
              </Text>
              {form.values.venue || "—"}
            </Text>
            <Text>
              <Text span fw={600}>
                {t("reviewSchedule")}:{" "}
              </Text>
              {tDay(form.values.day)} · {form.values.start}–{form.values.end}
            </Text>
            <Text>
              <Text span fw={600}>
                {t("reviewLevel")}:{" "}
              </Text>
              {(form.values.levelMin &&
                tLevel(form.values.levelMin as LevelId)) ||
                "—"}
              {" → "}
              {(form.values.levelMax &&
                tLevel(form.values.levelMax as LevelId)) ||
                "—"}
            </Text>
            <Text>
              <Text span fw={600}>
                {t("reviewSpots")}:{" "}
              </Text>
              {form.values.spotsTotal}
            </Text>
            <Text>
              <Text span fw={600}>
                {t("reviewPrice")}:{" "}
              </Text>
              {form.values.priceAmount || "—"}
            </Text>
            {error && (
              <Text c="red" size="sm" role="alert">
                {error}
              </Text>
            )}
            <Group>
              <Button variant="default" onClick={() => setActive(2)}>
                {t("back")}
              </Button>
              <Button
                loading={publishing}
                onClick={() => void publish()}
                data-testid="create-publish"
              >
                {publishing ? t("publishing") : t("publish")}
              </Button>
            </Group>
          </Stack>
        </Stepper.Step>
      </Stepper>
    </BrowsePage>
  );
}
