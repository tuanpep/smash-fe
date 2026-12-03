import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ProfilePageScreen } from "./profile-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Profile");
  return { title: t("title") };
}

export default function ProfilePage() {
  return <ProfilePageScreen />;
}
