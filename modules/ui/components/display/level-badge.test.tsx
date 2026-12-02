import { cleanup, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";

import { render } from "@/test-utils/render";

import { LevelBadge } from "./level-badge";

afterEach(cleanup);

test("renders with correct label", () => {
  render(<LevelBadge level="tb" label="TB" />);
  expect(screen.getByText("TB")).toBeInTheDocument();
});

test("applies level-specific CSS variables", () => {
  render(<LevelBadge level="newbie" label="Newbie" />);
  const badge = screen.getByText("Newbie");
  const style = window.getComputedStyle(badge);
  expect(badge).toHaveStyle({
    backgroundColor: "var(--smash-level-newbie-bg)",
    color: "var(--smash-level-newbie-fg)",
    borderColor: "var(--smash-level-newbie-bd)",
  });
});

test("accepts data-testid prop", () => {
  render(<LevelBadge level="pro" label="Pro" data-testid="level-badge-pro" />);
  expect(screen.getByTestId("level-badge-pro")).toBeInTheDocument();
});

test("renders all 9 levels correctly", () => {
  const levels = [
    { level: "newbie" as const, label: "Newbie" },
    { level: "y" as const, label: "Y" },
    { level: "tby" as const, label: "TBY" },
    { level: "tbMinus" as const, label: "TB-" },
    { level: "tb" as const, label: "TB" },
    { level: "tbPlus" as const, label: "TB+" },
    { level: "k" as const, label: "K" },
    { level: "kPlus" as const, label: "K+" },
    { level: "pro" as const, label: "Pro" },
  ];

  const { container } = render(
    <>
      {levels.map((item) => (
        <LevelBadge key={item.level} level={item.level} label={item.label} />
      ))}
    </>,
  );

  levels.forEach(({ label }) => {
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
