"use client";

import { useQuery } from "@tanstack/react-query";

import { ProfileScreen } from "@/modules/profile/components/profile-screen";
import { useProfileClient } from "@/modules/profile/profile-client-context";
import { ProfileReputation } from "@/modules/reputation/components/profile-reputation";

export function ProfilePageScreen() {
  const profileClient = useProfileClient();
  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => profileClient.getMe(),
  });

  const userId = profileQuery.data?.userId;

  return (
    <ProfileScreen
      reputation={userId ? <ProfileReputation userId={userId} /> : null}
    />
  );
}
