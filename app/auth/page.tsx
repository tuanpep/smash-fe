import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { WelcomeScreen } from "@/modules/auth/components/welcome-screen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.welcome");
  return { title: t("title") };
}

export default function AuthWelcomePage() {
  return <WelcomeScreen />;
}
