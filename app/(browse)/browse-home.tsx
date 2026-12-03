"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { MatchFeed } from "@/modules/matches/components/match-feed";
import { HostPromptGate } from "@/modules/prompts/components/host-prompt-gate";
import { useProfileClient } from "@/modules/profile/profile-client-context";

export function BrowseHome() {
  const t = useTranslations("Match.feed");
  const router = useRouter();
  const profileClient = useProfileClient();
  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => profileClient.getMe(),
  });

  return (
    <MatchFeed
      welcomeName={profileQuery.data?.profile.display_name_effective}
      hostGate={
        <HostPromptGate
          createLabel={t("create")}
          onContinue={() => {
            router.push("/matches/new");
          }}
        />
      }
    />
  );
}
