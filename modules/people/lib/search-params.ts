import { parseAsString, parseAsStringLiteral } from "nuqs";

export const peopleSearchParams = {
  q: parseAsString.withDefault(""),
  area: parseAsString.withDefault("all"),
  level: parseAsString.withDefault("all"),
  tab: parseAsStringLiteral(["all", "following"] as const).withDefault("all"),
};
