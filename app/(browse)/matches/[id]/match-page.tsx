"use client";

import { useQuery } from "@tanstack/react-query";

import {
  MatchDetail,
  type MatchDetailViewer,
} from "@/modules/matches/components/match-detail";
import { JoinPromptGate } from "@/modules/prompts/components/join-prompt-gate";
import { useProfileClient } from "@/modules/profile/profile-client-context";
import { HostReputation } from "@/modules/reputation/components/host-reputation";
import { PostMatchRating } from "@/modules/reputation/components/post-match-rating";

export function MatchPageScreen({ matchId }: { matchId: string }) {
  const profileClient = useProfileClient();
  const profileQuery = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => profileClient.getMe(),
  });

  const me = profileQuery.data;
  const viewer: MatchDetailViewer = {
    emailVerified: me?.emailVerified ?? false,
    isPending: profileQuery.isPending,
    asPlayer: me
      ? {
          id: me.userId,
          displayName: me.profile.display_name_effective,
          initials: me.initials,
          level: me.profile.level,
          isGuest: false,
          isYou: true,
          email: null,
          verified: me.emailVerified,
          outsideRange: false,
        }
      : null,
  };

  return (
    <MatchDetail
      matchId={matchId}
      viewer={viewer}
      hostReputation={(hostId) => <HostReputation hostId={hostId} />}
      postMatchRating={(match, now) => (
        <PostMatchRating
          match={match}
          now={now}
          meUserId={me?.userId ?? null}
        />
      )}
      renderJoin={(props) => <JoinPromptGate {...props} />}
    />
  );
}
