import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Title, Text } from "@mantine/core";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Home");
  return { title: t("title") };
}

export default async function Page() {
  const t = await getTranslations("Home");
  return (
    <>
      <Title order={1}>{t("title")}</Title>
      <Text c="dimmed">{t("empty")}</Text>
    </>
  );
}
