import { parseAsString, parseAsStringLiteral } from "nuqs";

/** Browse match list filters (URL search state). */
export const matchFeedSearchParams = {
  area: parseAsString.withDefault("all"),
  level: parseAsString.withDefault("all"),
  following: parseAsStringLiteral(["0", "1"] as const).withDefault("0"),
};

export const myMatchesTabParams = {
  tab: parseAsStringLiteral([
    "upcoming",
    "hosted",
    "past",
  ] as const).withDefault("upcoming"),
};
