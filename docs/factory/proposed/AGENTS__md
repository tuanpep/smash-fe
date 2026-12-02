# Smash Frontend - Agent Guide

This document guides AI coding agents working in the Smash frontend repository.

## Project Overview

Smash is a web application built with:

- **Next.js 16** (App Router) - React framework with server components
- **Mantine 9** - React component library
- **Arco Design** - Custom theme built on Mantine
- **TanStack Query** - Server state management
- **next-intl** - Internationalization (Vietnamese default, English)
- **TypeScript** - Type safety
- **Vitest** - Unit testing
- **Playwright** - End-to-end testing
- **bun** - Package manager and runtime

## Commands

All commands use `bun` as the package manager. Run from the repository root.

### Installation

```bash
bun install --frozen-lockfile
```

Always use `--frozen-lockfile` to ensure reproducible builds and prevent unintended dependency changes.

### Development

```bash
bun run dev          # Start dev server on http://localhost:3000
bun run build        # Build for production
bun run start        # Start production server
```

### Code Quality

```bash
bun run typecheck      # Type-check with TypeScript (tsc --noEmit)
bun run lint           # Lint with ESLint
bun run lint:fix       # Lint and auto-fix
bun run format         # Format code with Prettier
bun run format:check   # Check formatting without changes
bun run stylelint      # Lint CSS files
bun run check          # format:check, stylelint, typecheck, lint, test:run, i18n:check, build (seeds .env.local from .env.example when missing)
bun run pr             # Run check, then gh pr create --fill with the PR template
```

### Testing

```bash
bun run test         # Run unit tests in watch mode (Vitest)
bun run test:run     # Run unit tests once
bun run test:e2e     # Run end-to-end tests (Playwright)
```

## Local Gates (build-first)

1. **pre-commit** (husky + lint-staged): `eslint --fix` and `prettier --write` on staged files.
2. **pre-push**: `bun run check`. E2E stays in CI, not in pre-push.
3. Every cloud agent task **must** run `bun run check` locally and fix everything before opening a PR.
4. Prefer `bun run pr` / `scripts/open-pr.sh` so a PR is opened only after `check` passes.

## Review Policy (anti-loop)

- Gatekeeper reviews only when CI is green.
- Tier S and M: one Gatekeeper pass. Tier L: two passes.
- Later passes cover only new commits and only blocking findings.
- Advisory findings never block.
- Docs, formatting, lockfile, and dependency patch-bump-only changes need only CI.
- After the pass cap, Factory Lead decides and reports (no further review loops).

See also `docs/factory.md` and `docs/factory/tiers.md`.

## Testing Rules

**Critical: Follow these rules when working with tests.**

1. **Never delete or skip tests to make CI pass.** If a test fails, fix the code or the test, but do not remove it.
2. **Never update visual or e2e snapshots outside CI's environment.** Playwright snapshots are environment-specific. Let CI generate them.
3. **Quote command output when reporting test results.** Always include the actual error messages and stack traces in your summary.

## Project Structure

```
app/              Next.js App Router (pages, layouts, metadata)
  layout.tsx      Root layout with providers
  page.tsx        Home page
  providers.tsx   Client-side providers (Mantine, TanStack Query)
  env.ts          Environment variable validation (T3 Env)

modules/          Feature modules organized by domain
  ui/             Shared UI components and theme
    components/   Mantine/Arco component extensions
    theme/        Arco Design theme configuration

lib/              Shared utilities and configurations
  i18n/           Internationalization setup
    config.ts     Language configuration
    request.ts    Server-side translation helper
    actions.ts    Client-side language switching
  query/          TanStack Query configuration
    get-query-client.ts  Query client factory

messages/         Translation files
  en.json         English translations
  vi.json         Vietnamese translations (default)

e2e/              Playwright end-to-end tests
__tests__/        Unit tests (co-located with code or in this folder)
test-utils/       Shared testing utilities (render helpers)

.cursor/          Cursor-specific configuration
  skills/         Agent skills and guidelines
  hooks.json      Agent hooks (file edit guards, shell command filters)

.github/          GitHub configuration
  workflows/      CI/CD workflows
  CODEOWNERS      Code ownership rules
  pull_request_template.md  PR template

docs/factory/     Factory roles, tiers, and proposed protected-file installs
```

## Code Style

- **Components**: Use functional components with TypeScript. Prefer named exports.
- **Styling**: Use Mantine components with the Arco theme. Add custom CSS modules only when Mantine cannot achieve the design.
- **State**: Use TanStack Query for server state, React hooks for local state.
- **i18n**: Always use `next-intl` for user-facing text. Never hardcode strings.
- **Types**: Define explicit types. Avoid `any`.
- **Imports**: Use absolute imports via TypeScript path aliases (`@/`, `modules/`, `lib/`).
- **Comments**: Avoid obvious comments. Document non-obvious intent, trade-offs, or constraints only.

## Git Workflow

### Commits

- Use **Conventional Commits** format: `type(scope): description`
- Types: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`, `test`, `perf`
- Keep commits atomic and focused
- Examples:
  - `feat(ui): add loading indicator component`
  - `fix(ui): correct button disabled state`
  - `chore(deps): update Mantine to 9.8.4`

### Pull Requests

- **Small, focused PRs** - One feature or fix per PR
- Use the PR template (`.github/pull_request_template.md`)
- Link to relevant issues or specs
- Include evidence: screenshots for UI changes, quoted test output for fixes
- Wait for CI to pass before requesting Gatekeeper review
- Address review comments in new commits (do not force-push until approval)

### Branch Protection

The `main` branch is protected. All changes must go through pull requests.

## Boundaries: What Agents Can and Cannot Do

### ✅ Always Allowed

- Read any file in the repository
- Write code in `app/`, `modules/`, `lib/`, `e2e/`, `__tests__/`, `test-utils/`
- Run dev server, build, typecheck, lint, format, stylelint, unit tests
- Fix lint, type, or test errors
- Update documentation in `README.md`, `docs/`, or comments
- Create feature branches following the naming convention: `feat/<task-id>-<slug>`

### ⚠️ Ask First

**Never do these without explicit approval:**

- Add new dependencies to `package.json`
- Upgrade major versions of existing dependencies
- Change CI workflow files (`.github/workflows/**`)
- Modify CODEOWNERS (`.github/CODEOWNERS`)
- Edit `AGENTS.md` (this file requires human approval due to hook protection)
- Change permission or authentication logic
- Alter database schemas or migrations
- Modify environment variable validation (`app/env.ts`)
- Update `.cursor/hooks.json` or hook scripts

### 🚫 Never

**These are strictly forbidden:**

- Commit secrets, API keys, or credentials
- Edit `.github/workflows/**` without approval
- Edit `.github/CODEOWNERS` without approval
- Weaken lint rules or test coverage
- Skip or delete tests
- Merge pull requests (humans merge after review)
- Force-push to `main` or other protected branches
- Delete the repository or its core files
- Run destructive commands (`rm -rf`, `git reset --hard` on shared branches)

## Development Workflow

1. **Branch**: Create a feature branch from `dev` (default) unless instructed otherwise
2. **Code**: Make focused changes
3. **Test**: Run `bun run check` locally and fix all failures (required before PR)
4. **Commit**: Use Conventional Commits format (lint-staged runs on pre-commit)
5. **Push**: Push your branch (`bun run check` runs on pre-push)
6. **PR**: Open a pull request using the template (`bun run pr`)
7. **CI**: Wait for CI to pass (Gatekeeper does not review red CI)
8. **Review**: Gatekeeper per anti-loop policy; address blocking findings only on later passes
9. **Merge**: A human will merge after approval

## Common Tasks

### Adding a new module

1. Create `modules/<name>/` directory
2. Add `components/`, `lib/`, types as needed
3. Add unit tests co-located or in `__tests__/`
4. Update this documentation if needed

### Adding a translation

1. Add keys to `messages/en.json` and `messages/vi.json`
2. Use `useTranslations()` hook in components
3. For server components, use `getTranslations()` from `next-intl/server`

### Adding an e2e test

1. Create `e2e/<feature>.spec.ts`
2. Use Playwright best practices (data-testid for selectors)
3. Run locally with `bun run test:e2e`
4. Let CI generate snapshots if needed

## Environment Variables

Defined in `app/env.ts` using `@t3-oss/env-nextjs`. See `.env.example` for required variables.

## Resources

- [Next.js Docs](https://nextjs.org/docs) - Framework documentation
- [Mantine UI](https://mantine.dev/) - Component library
- [TanStack Query](https://tanstack.com/query) - Data fetching
- [next-intl](https://next-intl-docs.vercel.app/) - Internationalization
- `.cursor/skills/app-modules/SKILL.md` - Detailed module guidelines

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Clean UI principles

- Use the existing Mantine components and default styles. Add custom CSS only when a concrete interaction or layout requires it.
- Keep pages focused on the current task. Do not repeat navigation, project context or actions without a distinct purpose.
- Prefer clear labels over explanatory paragraphs. Remove hints, subtitles and help text that repeat a heading, button or familiar control.
- Show help only when a decision is ambiguous or a user needs it to proceed. Place it beside the relevant action, not in a permanent page-wide explanation.
- Keep necessary validation, recovery instructions, accessibility labels and material limitations. A clean UI must not hide data loss, uncertainty, demo-only behavior or lack of live delivery.
- State shared limitations once in concise language. Do not repeat disclaimers on every card or expose implementation details as user guidance.
- Use short empty states with a useful next action. Do not explain obvious alternatives already visible on the page.
- Review every added sentence: if removing it does not change the user's decision, understanding of an outcome or ability to recover, remove it.
