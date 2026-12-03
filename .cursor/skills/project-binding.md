# project-binding.md

Single Next.js App Router repo. Profile: `next-app`.

Do not add Nx, `src/`, or `features/<slice>/{api,data,domain,ui}`.

## Layout (`fe-next`)

| Field                    | Value                                                                                                    |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| Profile                  | `next-app`                                                                                               |
| App routes               | `app/`                                                                                                   |
| Feature modules          | `modules/<feature>/`                                                                                     |
| Feature UI               | `modules/<feature>/components/`                                                                          |
| Feature logic            | `modules/<feature>/lib/`                                                                                 |
| Feature writes           | `modules/<feature>/actions.ts`                                                                           |
| Shared presentational UI | `modules/ui/components/` (plain props only)                                                              |
| Feature-agnostic code    | `lib/` (i18n, query client, env)                                                                         |
| Copy                     | `messages/<locale>.json`                                                                                 |
| Unit tests               | colocated `*.test.ts(x)`; lib-only may use `__tests__/`                                                  |
| E2E                      | `e2e/*.spec.ts`                                                                                          |
| Test wrapper             | `test-utils/render`                                                                                      |
| Env module               | `lib/env.ts`                                                                                             |
| Import alias             | `@/`                                                                                                     |
| Do not add               | `src/`, `pages/`, `packages/`, root `components/`, `hooks/`, `services/`, `middleware.ts` on Next.js 16+ |

## Commands

Package manager: `bun` (`packageManager` is `bun@1.4.5`).

| Field       | Value                |
| ----------- | -------------------- |
| dev         | `bun run dev`        |
| check       | `bun run check`      |
| typecheck   | `bun run typecheck`  |
| lint        | `bun run lint`       |
| unit        | `bun run test:run`   |
| e2e         | `bun run test:e2e`   |
| i18n verify | `bun run i18n:check` |

## Git (`fe-git-workflow`)

| Field                 | Value          |
| --------------------- | -------------- |
| Workflow model        | `github-flow`  |
| Default branch        | `dev`          |
| Feature branch prefix | `feat/`        |
| Commit format         | `conventional` |
| PR merge method       | squash         |
| Protected branches    | `main`         |

## UI (`fe-ui` + `fe-mantine`)

| Field     | Value                                                                  |
| --------- | ---------------------------------------------------------------------- |
| Library   | `@mantine/core` (`^9.8.3`)                                             |
| Theme     | Ant Design–skinned Mantine (`lib/theme`, `antd.css`, `@/theme`)        |
| Styles    | theme + `antd.css`; CSS modules only when the library cannot do layout |
| Icons     | named imports from `@tabler/icons-react`                               |
| Screen UX | `@fe-ui` patterns (one job, one density). Map widgets to Mantine       |

## Data and URL state

| Field             | Value                                                      |
| ----------------- | ---------------------------------------------------------- |
| Server state      | `@tanstack/react-query`                                    |
| Query client      | `lib/query/get-query-client.ts`                            |
| Providers         | `app/providers.tsx`                                        |
| Router            | `next-app`                                                 |
| Search update API | `nuqs`                                                     |
| Parsers           | `modules/<feature>/lib/search-params.ts`                   |
| History           | `replace` while editing filters                            |
| Write door        | feature `actions.ts`; `app/api` only for non-React clients |

## Forms (`fe-forms`)

| Field           | Value                                                               |
| --------------- | ------------------------------------------------------------------- |
| Form library    | `@mantine/form`                                                     |
| Schema          | `zod` (Zod 4: `import { z } from "zod/v4"`)                         |
| Schema path     | `modules/<feature>/lib/schema.ts`                                   |
| Client resolver | not installed (`mantine-form-zod-resolver`)                         |
| Server          | action re-parses the same schema; expected errors are return values |

## i18n (`fe-i18n`)

| Field           | Value                                                  |
| --------------- | ------------------------------------------------------ |
| Library         | `next-intl`                                            |
| Routing         | cookie, no `[locale]` segment                          |
| Cookie          | `DX_LOCALE` (`lib/i18n/config.ts`)                     |
| Files           | `messages/<locale>.json`                               |
| Default locale  | `vi`                                                   |
| Shipped locales | `vi`, `en`                                             |
| Client hook     | `useTranslations`                                      |
| Server          | `getTranslations` from `next-intl/server`              |
| Verify          | `bun run i18n:check` (same keys in every shipped file) |

## Testing (`fe-testing`)

| Field          | Value                                          |
| -------------- | ---------------------------------------------- |
| Runner         | Vitest                                         |
| E2E            | Playwright                                     |
| Queries        | `getByRole`                                    |
| Mock boundary  | the repo's single fetch helper, not `useQuery` |
| Colocated spec | yes for screens                                |

## Security (`fe-security`)

| Field           | Value                                                 |
| --------------- | ----------------------------------------------------- |
| Auth            | `modules/auth/client.ts`; pages do not receive tokens |
| Redirect params | same-origin relative paths only (`next`, `returnUrl`) |
| Env             | `lib/env.ts`; no `NEXT_PUBLIC_` secrets               |
