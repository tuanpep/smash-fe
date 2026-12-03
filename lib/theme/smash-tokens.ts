export const levelBadge = {
  newbie: { color: "gray", bg: "#f7f8fa", fg: "#2e3338", border: "#c9cdd4" },
  y: { color: "cyan", bg: "#e8fffb", fg: "#014850", border: "#89e9e0" },
  tby: { color: "green", bg: "#e8ffea", fg: "#005a1a", border: "#7be188" },
  tbMinus: { color: "lime", bg: "#fcffe8", fg: "#2d4902", border: "#c9e968" },
  tb: { color: "yellow", bg: "#fffce8", fg: "#5a3802", border: "#fadc6d" },
  tbPlus: { color: "orange", bg: "#fff7e8", fg: "#803200", border: "#ffb65d" },
  k: { color: "orange", bg: "#fff3e8", fg: "#7a240c", border: "#faac7b" },
  kPlus: { color: "pink", bg: "#ffe8f1", fg: "#7a0a4e", border: "#fb9dc7" },
  pro: { color: "violet", bg: "#f5e8ff", fg: "#5522a0", border: "#c396ed" },
} as const;

export const levelOrder = [
  "newbie",
  "y",
  "tby",
  "tbMinus",
  "tb",
  "tbPlus",
  "k",
  "kPlus",
  "pro",
] as const;

/** Readable status text on light surfaces (WCAG-minded, not raw Ant seeds). */
export const semanticText = {
  error: "#cb272d",
  success: "#008026",
  warning: "#a64500",
  dimmed: "#6b7785",
} as const;

export type LevelId = (typeof levelOrder)[number];
