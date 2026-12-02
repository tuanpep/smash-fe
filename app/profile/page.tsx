import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ProfileScreen } from "@/modules/profile/components/profile-screen";
import { ProfileClientProvider } from "@/modules/profile/profile-client-context";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Profile");
  return { title: t("title") };
}

export default function ProfilePage() {
  return (
    <ProfileClientProvider>
      <ProfileScreen />
    </ProfileClientProvider>
  );
}
