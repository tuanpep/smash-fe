import type { LevelId } from "@/lib/theme/smash-tokens";

export type SmashPerson = {
  id: string;
  displayName: string;
  initials: string;
  level: LevelId | null;
  areaCode: string | null;
  hostedCount: number;
  isHost: boolean;
};
