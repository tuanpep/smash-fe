import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { SocialFailureScreen } from "@/modules/auth/components/social-failure-screen";
import { sanitizeNextPath } from "@/modules/auth/lib/next-path";
import {
  parseSocialFailureState,
  socialFailureTitleKey,
} from "@/modules/auth/lib/social-state";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const state = parseSocialFailureState(params.state);
  const t = await getTranslations("Auth.social");
  if (!state) {
    return { title: t("googleError") };
  }
  return { title: t(socialFailureTitleKey(state)) };
}

async function SocialPageContent({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; next?: string }>;
}) {
  const params = await searchParams;
  const state = parseSocialFailureState(params.state);
  const next = sanitizeNextPath(params.next);
  if (!state) {
    const query = next ? `?next=${encodeURIComponent(next)}` : "";
    redirect(`/auth${query}`);
  }

  return <SocialFailureScreen state={state} next={params.next ?? null} />;
}

export default function AuthSocialPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; next?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <SocialPageContent searchParams={searchParams} />
    </Suspense>
  );
}
