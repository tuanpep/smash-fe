import { createFixturePeople } from "./fixtures";
import type { SmashPerson } from "./types";

export type PeopleListFilter = {
  q: string;
  area: string;
  level: string;
  followingOnly: boolean;
};

export type PeopleClient = {
  listPeople(
    filter: PeopleListFilter,
    followedIds: string[],
  ): Promise<SmashPerson[]>;
  getPerson(id: string): Promise<SmashPerson | null>;
};

export function createFakePeopleClient(
  people = createFixturePeople(),
): PeopleClient {
  const byId = new Map(people.map((person) => [person.id, person]));

  return {
    async listPeople(filter, followedIds) {
      const q = filter.q.trim().toLowerCase();
      return people.filter((person) => {
        if (filter.followingOnly && !followedIds.includes(person.id)) {
          return false;
        }
        if (filter.area !== "all" && person.areaCode !== filter.area) {
          return false;
        }
        if (filter.level !== "all" && person.level !== filter.level) {
          return false;
        }
        if (q && !person.displayName.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
    },
    async getPerson(id) {
      return byId.get(id) ?? null;
    },
  };
}
