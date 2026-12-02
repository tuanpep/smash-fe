import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { VerifyEmailScreen } from "@/modules/auth/components/verify-email-screen";
import { validateEmail } from "@/modules/auth/lib/email";
import { sanitizeNextPath } from "@/modules/auth/lib/next-path";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.inactive");
  return { title: t("title") };
}

async function VerifyPageContent({
  searchParams,
}: {
  searchParams: Promise<{
    email?: string;
    cooldown?: string;
    next?: string;
  }>;
}) {
  const params = await searchParams;
  const email = params.email?.trim() ?? "";
  const next = sanitizeNextPath(params.next);
  if (validateEmail(email) !== "ok") {
    const query = next
      ? `?state=facebook-no-email&next=${encodeURIComponent(next)}`
      : "?state=facebook-no-email";
    redirect(`/auth/social${query}`);
  }

  const cooldownRaw = Number(params.cooldown ?? "0");
  const initialCooldownSeconds = Number.isFinite(cooldownRaw)
    ? Math.max(0, Math.floor(cooldownRaw))
    : 0;

  return (
    <VerifyEmailScreen
      email={email.toLowerCase()}
      initialCooldownSeconds={initialCooldownSeconds}
      next={params.next ?? null}
    />
  );
}

export default function AuthVerifyPage({
  searchParams,
}: {
  searchParams: Promise<{
    email?: string;
    cooldown?: string;
    next?: string;
  }>;
}) {
  return (
    <Suspense fallback={null}>
      <VerifyPageContent searchParams={searchParams} />
    </Suspense>
  );
}
