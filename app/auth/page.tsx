import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { WelcomeScreen } from "@/modules/auth/components/welcome-screen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.welcome");
  return { title: t("title") };
}

async function WelcomePageContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <WelcomeScreen next={params.next ?? null} />;
}

export default function AuthWelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <WelcomePageContent searchParams={searchParams} />
    </Suspense>
  );
}
