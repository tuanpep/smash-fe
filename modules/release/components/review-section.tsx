"use client";

import {
  Avatar,
  Button,
  Group,
  Rating,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconAlertTriangle, IconArrowBackUp } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Comment } from "@/modules/ui/components/display/comment";
import { ResizeBox } from "@/modules/ui/components/display/resize-box";
import { Message } from "@/modules/ui/components/feedback/message";
import { Mentions } from "@/modules/ui/components/inputs/mentions";
import { Transfer } from "@/modules/ui/components/inputs/transfer";
import { Popconfirm } from "@/modules/ui/components/overlays/popconfirm";
import { Trigger } from "@/modules/ui/components/overlays/trigger";

import { people } from "../lib/fixtures";

export function ReviewSection() {
  const t = useTranslations("Release");
  const [note, setNote] = useState("");
  const [reviewers, setReviewers] = useState<string[]>(["morgan"]);
  const [withdrawn, setWithdrawn] = useState(false);

  return (
    <Stack id="review" component="section" gap="md">
      <Title order={2}>{t("sections.review")}</Title>
      <Group role="group" aria-label={t("owners")}>
        <Avatar name="Alex Chen" color="initials" />
        <Avatar size={56} name="Samira Khan" color="initials" />
        <Avatar name="Morgan Lee" radius="sm" color="initials" />
      </Group>
      <ResizeBox
        label={t("resize")}
        defaultSize={210}
        minSize={160}
        maxSize={480}
      >
        <Comment
          author="Morgan Lee"
          avatar={<Avatar name="Morgan Lee" color="initials" aria-hidden />}
          content={t("comment")}
          timestamp={{ dateTime: "2026-12-01T16:40:00", label: "16:40" }}
        />
      </ResizeBox>
      <Mentions
        label={t("mentions")}
        value={note}
        onChange={setNote}
        suggestions={[...people]}
        nothingFoundMessage={t("nothingFound")}
      />
      <Transfer
        items={[...people]}
        value={reviewers}
        onChange={setReviewers}
        labels={{
          source: t("available"),
          target: t("members"),
          search: t("searchPeople"),
          moveToTarget: t("add"),
          moveToSource: t("remove"),
        }}
      />
      <Rating defaultValue={4} aria-label={t("confidence")} />
      <Stack
        role="region"
        aria-label={t("approval")}
        align="flex-start"
        gap="sm"
      >
        <Popconfirm
          title={t("question")}
          confirmLabel={t("confirm")}
          cancelLabel={t("cancel")}
          onConfirm={() => setWithdrawn(true)}
        >
          <Button leftSection={<IconArrowBackUp size={16} aria-hidden />}>
            {t("withdraw")}
          </Button>
        </Popconfirm>
        {withdrawn && <Message tone="success">{t("withdrawn")}</Message>}
      </Stack>
      <Trigger label={t("risks")} content={<Text>{t("riskBody")}</Text>}>
        <Button
          variant="default"
          leftSection={<IconAlertTriangle size={16} aria-hidden />}
        >
          {t("risks")}
        </Button>
      </Trigger>
    </Stack>
  );
}
