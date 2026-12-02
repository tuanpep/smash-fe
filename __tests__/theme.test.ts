import { expect, test } from "vitest";
import {
  levelBadge,
  levelOrder,
  semanticText,
} from "@/modules/ui/theme/smash-tokens";
import { arcoTheme } from "@/modules/ui/theme/arco-theme";

test("levelBadge tokens match design spec", () => {
  expect(levelBadge).toEqual({
    newbie: { color: "gray", bg: "#f7f8fa", fg: "#4e5969", border: "#c9cdd4" },
    y: { color: "cyan", bg: "#e8fffb", fg: "#03616c", border: "#89e9e0" },
    tby: { color: "green", bg: "#e8ffea", fg: "#008026", border: "#7be188" },
    tbMinus: { color: "lime", bg: "#fcffe8", fg: "#437004", border: "#c9e968" },
    tb: { color: "gold", bg: "#fffce8", fg: "#774b04", border: "#fadc6d" },
    tbPlus: {
      color: "orange",
      bg: "#fff7e8",
      fg: "#a64500",
      border: "#ffb65d",
    },
    k: { color: "orangered", bg: "#fff3e8", fg: "#a23511", border: "#faac7b" },
    kPlus: {
      color: "magenta",
      bg: "#ffe8f1",
      fg: "#a11069",
      border: "#fb9dc7",
    },
    pro: { color: "purple", bg: "#f5e8ff", fg: "#722ed1", border: "#c396ed" },
  });
});

test("levelOrder tokens match design spec", () => {
  expect(levelOrder).toEqual([
    "newbie",
    "y",
    "tby",
    "tbMinus",
    "tb",
    "tbPlus",
    "k",
    "kPlus",
    "pro",
  ]);
});

test("semanticText tokens match design spec", () => {
  expect(semanticText).toEqual({
    error: "#cb272d",
    success: "#008026",
    warning: "#a64500",
    dimmed: "#6b7785",
  });
});

test("theme overrides include Phase 1 tokens", () => {
  expect(arcoTheme.respectReducedMotion).toBe(true);
  expect(arcoTheme.defaultRadius).toBe("sm");
  expect(arcoTheme.radius?.xs).toContain("0.125rem");
  expect(arcoTheme.radius?.sm).toContain("0.25rem");
  expect(arcoTheme.radius?.md).toContain("0.5rem");
  expect(arcoTheme.radius?.lg).toContain("0.5rem");
  expect(arcoTheme.radius?.xl).toContain("0.5rem");
  expect(arcoTheme.headings?.sizes?.h4?.fontSize).toContain("1.5rem");
  expect(arcoTheme.headings?.sizes?.h4?.lineHeight).toBe("1.42");
  expect(arcoTheme.headings?.sizes?.h4?.fontWeight).toBe("500");
  expect(arcoTheme.headings?.sizes?.h5?.fontSize).toContain("1.25rem");
  expect(arcoTheme.headings?.sizes?.h5?.lineHeight).toBe("1.4");
  expect(arcoTheme.headings?.sizes?.h5?.fontWeight).toBe("500");
  expect(arcoTheme.headings?.sizes?.h6?.fontSize).toContain("1rem");
  expect(arcoTheme.headings?.sizes?.h6?.lineHeight).toBe("1.5");
  expect(arcoTheme.headings?.sizes?.h6?.fontWeight).toBe("500");
});

test("theme.other includes all required tokens", () => {
  expect(arcoTheme.other).toBeDefined();
  expect(arcoTheme.other?.levelBadge).toEqual(levelBadge);
  expect(arcoTheme.other?.levelOrder).toEqual(levelOrder);
  expect(arcoTheme.other?.semanticText).toEqual(semanticText);
  expect(arcoTheme.other?.touchTarget).toBe(44);
  expect(arcoTheme.other?.controlHeightTouch).toBe(48);
  expect(arcoTheme.other?.otpLength).toBe(6);
  expect(arcoTheme.other?.otpResendCooldownSeconds).toBe(60);
  expect(arcoTheme.other?.otpMaxWrongAttempts).toBe(5);
  expect(arcoTheme.other?.levelReAskMax).toBe(3);
  expect(arcoTheme.other?.completenessCardHideDays).toBe(14);
  expect(arcoTheme.other?.hostEmailVisibleDays).toBe(7);
  expect(arcoTheme.other?.guestHoldMinutes).toBe(10);
  expect(arcoTheme.other?.guestHoldAnnounceAtSeconds).toEqual([
    300, 120, 60, 30,
  ]);
  expect(arcoTheme.other?.guestCodeMaxAttempts).toBe(5);
  expect(arcoTheme.other?.lateCancelCutoffMinutes).toBe(120);
  expect(arcoTheme.other?.defaultNamePrefix).toBe("Player");
  expect(arcoTheme.other?.defaultNameSuffixLength).toBe(4);
  expect(arcoTheme.other?.sheetMaxHeight).toBe("92dvh");
});
