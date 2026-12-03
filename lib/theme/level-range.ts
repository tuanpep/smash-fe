import { levelOrder, type LevelId } from "./smash-tokens";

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
