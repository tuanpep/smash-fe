import type { LevelId } from "@/lib/theme/smash-tokens";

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
