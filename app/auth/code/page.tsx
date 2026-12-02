import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { CodeScreen } from "@/modules/auth/components/code-screen";
import { validateEmail } from "@/modules/auth/lib/email";
import { sanitizeNextPath } from "@/modules/auth/lib/next-path";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.code");
  return { title: t("title") };
}

async function CodePageContent({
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
    const query = next ? `?next=${encodeURIComponent(next)}` : "";
    redirect(`/auth${query}`);
  }

  const cooldownRaw = Number(params.cooldown ?? "0");
  const initialCooldownSeconds = Number.isFinite(cooldownRaw)
    ? Math.max(0, Math.floor(cooldownRaw))
    : 0;

  return (
    <CodeScreen
      email={email.toLowerCase()}
      initialCooldownSeconds={initialCooldownSeconds}
      next={params.next ?? null}
    />
  );
}

export default function AuthCodePage({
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
      <CodePageContent searchParams={searchParams} />
    </Suspense>
  );
}
