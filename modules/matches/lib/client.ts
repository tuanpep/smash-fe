import { createFixtureActivity, type ActivityItem } from "./activity";
import { filterMatches } from "./filter";
import { createFixtureMatches } from "./fixtures";
import type {
  CreateMatchInput,
  MatchListFilter,
  MatchPlayer,
  MyMatchesTab,
  SmashMatch,
} from "./types";
import { isMatchFull } from "./types";

export type AddGuestResult = "ok" | "full" | "missing";

export type MatchClient = {
  listMatches(filter: MatchListFilter): Promise<SmashMatch[]>;
  getMatch(id: string): Promise<SmashMatch | null>;
  listMyMatches(tab: MyMatchesTab, viewerId?: string): Promise<SmashMatch[]>;
  listActivity(): Promise<ActivityItem[]>;
  createMatch(
    input: CreateMatchInput,
    host: { id: string; name: string; initials: string },
  ): Promise<SmashMatch>;
  isFollowing(hostId: string): boolean;
  setFollowing(hostId: string, following: boolean): Promise<boolean>;
  listFollowedHostIds(): string[];
  addGuest(matchId: string, player: MatchPlayer): Promise<AddGuestResult>;
  addPlayer(
    matchId: string,
    player: MatchPlayer,
  ): Promise<AddGuestResult | "already">;
  addWaitlist(matchId: string, playerId: string): Promise<"ok" | "missing">;
  isWaitlisted(matchId: string, playerId: string): boolean;
  removeGuest(matchId: string, email: string): Promise<boolean>;
};

export type FakeMatchClientOptions = {
  matches?: SmashMatch[];
  failList?: boolean;
  now?: number;
};

export type FakeMatchClient = MatchClient & {
  failList: boolean;
  followedHostIds: Set<string>;
  waitlists: Map<string, Set<string>>;
};

function delay(): Promise<void> {
  return Promise.resolve();
}

export function createFakeMatchClient(
  options: FakeMatchClientOptions = {},
): FakeMatchClient {
  const now = options.now ?? Date.now();
  const matches = new Map<string, SmashMatch>(
    (options.matches ?? createFixtureMatches(now)).map((match) => [
      match.id,
      match,
    ]),
  );
  const followedHostIds = new Set<string>();
  const waitlists = new Map<string, Set<string>>();
  const activity = createFixtureActivity(now);

  const client: FakeMatchClient = {
    failList: options.failList ?? false,
    followedHostIds,
    waitlists,
    async listMatches(filter) {
      await delay();
      if (client.failList) {
        throw new Error("network");
      }
      let list = filterMatches([...matches.values()], filter);
      if (filter.followingOnly) {
        list = list.filter((match) => followedHostIds.has(match.hostId));
      }
      return list;
    },
    async getMatch(id) {
      await delay();
      return matches.get(id) ?? null;
    },
    async listMyMatches(tab, viewerId = "p-you") {
      await delay();
      const all = [...matches.values()];
      if (tab === "hosted") {
        return all.filter((match) => match.hostId === "host-me");
      }
      if (tab === "past") {
        return all.filter((match) => Date.parse(match.endsAt) < now);
      }
      return all.filter(
        (match) =>
          Date.parse(match.startsAt) >= now &&
          match.players.some((p) => p.isYou || p.id === viewerId),
      );
    },
    async listActivity() {
      await delay();
      return activity;
    },
    async createMatch(input, host) {
      await delay();
      const id = `m-created-${matches.size + 1}`;
      const startsAt = new Date(now + 4 * 60 * 60 * 1000).toISOString();
      const endsAt = new Date(now + 6 * 60 * 60 * 1000).toISOString();
      const match: SmashMatch = {
        id,
        venue: input.venue,
        areaCode: input.areaCode,
        day: input.day,
        start: input.start,
        end: input.end,
        startsAt,
        endsAt,
        priceAmount: input.priceAmount,
        spotsTotal: input.spotsTotal,
        hostId: host.id,
        hostName: host.name,
        hostInitials: host.initials,
        hostMatchCount: 1,
        note: input.note,
        guestOk: input.guestOk,
        levelMin: input.levelMin,
        levelMax: input.levelMax,
        players: [],
      };
      matches.set(id, match);
      activity.unshift({
        id: `a-${id}`,
        kind: "hosted",
        name: host.name,
        venue: input.venue,
        at: new Date().toISOString(),
      });
      return match;
    },
    isFollowing(hostId) {
      return followedHostIds.has(hostId);
    },
    listFollowedHostIds() {
      return [...followedHostIds];
    },
    async setFollowing(hostId, following) {
      await delay();
      if (following) {
        followedHostIds.add(hostId);
      } else {
        followedHostIds.delete(hostId);
      }
      return followedHostIds.has(hostId);
    },
    async addPlayer(matchId, player) {
      await delay();
      const match = matches.get(matchId);
      if (!match) {
        return "missing";
      }
      if (
        match.players.some(
          (item) => item.id === player.id || (item.isYou && player.isYou),
        )
      ) {
        return "already";
      }
      if (isMatchFull(match)) {
        return "full";
      }
      matches.set(matchId, {
        ...match,
        players: [...match.players, player],
      });
      return "ok";
    },
    async addGuest(matchId, player) {
      const result = await client.addPlayer(matchId, player);
      return result === "already" ? "ok" : result;
    },
    async addWaitlist(matchId, playerId) {
      await delay();
      if (!matches.has(matchId)) {
        return "missing";
      }
      const set = waitlists.get(matchId) ?? new Set<string>();
      set.add(playerId);
      waitlists.set(matchId, set);
      return "ok";
    },
    isWaitlisted(matchId, playerId) {
      return waitlists.get(matchId)?.has(playerId) ?? false;
    },
    async removeGuest(matchId, email) {
      await delay();
      const match = matches.get(matchId);
      if (!match) {
        return false;
      }
      const next = match.players.filter(
        (item) => !(item.isGuest && item.email === email),
      );
      const removed = next.length !== match.players.length;
      matches.set(matchId, { ...match, players: next });
      return removed;
    },
  };

  return client;
}
