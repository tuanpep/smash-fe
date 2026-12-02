import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ReleaseDesk } from "@/modules/release/components/release-desk";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Release");
  return { title: t("title") };
}

export default function Page() {
  return <ReleaseDesk />;
}
