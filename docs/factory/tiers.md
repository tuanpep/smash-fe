# Factory tiers (Factory Lead picks; Gatekeeper may raise)
Raise to L if the diff touches auth, personal data, secrets, payments, new dependencies, CI or agent permissions, or adds new screens.

| Tier | When | Flow |
|---|---|---|
| S | bug, small tweak, dependency bump | 5-line task with an acceptance command -> one cloud agent -> CI green -> Gatekeeper one pass -> user merges |
| M | feature using existing patterns | cloud agent plans (Plan Mode), writes specs/<feature>.md, builds in the same session -> CI green -> Gatekeeper reviews against spec -> user merges. No Figma unless new screens. |
| L | new area, auth, payments, data, new screens | optional research role -> Designer (Figma, frame limit) -> architect role writes one spec (high effort) incl. security section -> several cloud agents from that one spec -> Gatekeeper reviews each PR then once overall -> user merges |

## Rules for every tier
- One Markdown file is the hand-off artifact. Messages are a path plus a one-line ask; replies are at most ~10 lines plus a path.
- No relaying questions. Factory Lead answers them itself and appends to specs/decisions.md (decision, why, alternative).
- Patch, don't rebuild: a changed decision edits only the affected sections and tasks; batch decisions into one pass.
- Effort: low for routing, S and M review, sweeps; mid-tier model by default for implementation; high only for L specs and hard bugs.
- Caps per task: cost cap stated in the task, one spec revision pass, 2 review rounds, stop and report when the cap is hit.
- Gates kept: CI green with no skipped tests, independent Gatekeeper review, user merges. Hard stops: merge, prod deploy, money/credentials, deleting data/repos, legal.
- Measure per merged PR: tokens, wakes, hops per decision, review rounds, CI first-pass rate, tier mix, defects after merge.

## Build-first policy (2026-12-02)
- Quality checks run on the developer machine before a PR exists: lint-staged on commit, `check` (typecheck, lint, unit, build) on push; PRs are opened only after `check` passes.
- Gatekeeper never reviews red CI. Passes: S/M one, L two. Later passes cover only new commits and only blocking findings. Advisory findings never block. Docs/format/lockfile-only changes: CI is enough.
- Design and review are for L only; S and M go straight to coding.
