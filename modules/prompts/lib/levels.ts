import { levelOrder, type LevelId } from "@/modules/ui/theme/smash-tokens";

/** Wire format used by smash-api Level enum. */
export type ApiLevel =
  | "newbie"
  | "y"
  | "tby"
  | "tb_minus"
  | "tb"
  | "tb_plus"
  | "k"
  | "k_plus"
  | "pro";

const toApi: Record<LevelId, ApiLevel> = {
  newbie: "newbie",
  y: "y",
  tby: "tby",
  tbMinus: "tb_minus",
  tb: "tb",
  tbPlus: "tb_plus",
  k: "k",
  kPlus: "k_plus",
  pro: "pro",
};

const fromApi = Object.fromEntries(
  Object.entries(toApi).map(([id, api]) => [api, id]),
) as Record<ApiLevel, LevelId>;

export function levelToApi(level: LevelId): ApiLevel {
  return toApi[level];
}

export function levelFromApi(level: ApiLevel): LevelId {
  return fromApi[level];
}

export function isLevelId(value: string): value is LevelId {
  return (levelOrder as readonly string[]).includes(value);
}

export function levelIndex(level: LevelId): number {
  return levelOrder.indexOf(level);
}

/** Inclusive range. Null min/max means open (no bound). */
export function isLevelInRange(
  level: LevelId,
  levelMin: LevelId | null,
  levelMax: LevelId | null,
): boolean {
  const index = levelIndex(level);
  if (levelMin !== null && index < levelIndex(levelMin)) {
    return false;
  }
  if (levelMax !== null && index > levelIndex(levelMax)) {
    return false;
  }
  return true;
}

export function hasLevelRange(
  levelMin: LevelId | null,
  levelMax: LevelId | null,
): boolean {
  return levelMin !== null || levelMax !== null;
}

export function resolveLevelRange(
  levelMin: LevelId | null,
  levelMax: LevelId | null,
): [LevelId, LevelId] | null {
  if (!hasLevelRange(levelMin, levelMax)) {
    return null;
  }
  return [
    levelMin ?? levelOrder[0],
    levelMax ?? levelOrder[levelOrder.length - 1],
  ];
}
