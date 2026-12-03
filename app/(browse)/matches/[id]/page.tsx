import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { MatchDetailPending } from "@/modules/matches/components/match-detail";

import { MatchPageScreen } from "./match-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Match.feed");
  return { title: t("title") };
}

export default function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<MatchDetailPending />}>
      <MatchContent params={params} />
    </Suspense>
  );
}

async function MatchContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MatchPageScreen matchId={id} />;
}
