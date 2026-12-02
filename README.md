# Smash Frontend

Smash frontend application built with **Next.js 16**, **Mantine**, **TanStack Query**, and **next-intl**.

## Getting Started

### Installation

```bash
bun install
```

### Development

```bash
bun run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Script                 | Description                                                |
| ---------------------- | ---------------------------------------------------------- |
| `bun run dev`          | Start development server                                   |
| `bun run build`        | Build for production                                       |
| `bun run start`        | Start production server                                    |
| `bun run lint`         | Run ESLint                                                 |
| `bun run lint:fix`     | Run ESLint and fix issues                                  |
| `bun run format`       | Format code with Prettier                                  |
| `bun run format:check` | Check code formatting                                      |
| `bun run typecheck`    | Type-check with TypeScript                                 |
| `bun run stylelint`    | Lint CSS files                                             |
| `bun run test`         | Run unit tests in watch mode                               |
| `bun run test:run`     | Run unit tests once                                        |
| `bun run test:e2e`     | Run end-to-end tests                                       |
| `bun run check`        | Run all checks (format, lint, stylelint, typecheck, tests) |

## Project Structure

```
app/              - Next.js app directory (pages and layouts)
modules/          - Feature modules
  ui/             - Shared UI components and theme
  release/        - Example feature module
lib/              - Shared utilities
  i18n/           - Internationalization configuration
  query/          - TanStack Query setup
messages/         - Translation files (vi.json, en.json)
e2e/              - Playwright end-to-end tests
__tests__/        - Unit tests
```

## Features

- **Next.js 16** with App Router
- **Mantine UI** components with Arco Design theme
- **TanStack Query** for data fetching
- **next-intl** for internationalization (Vietnamese default, English)
- **TypeScript** for type safety
- **Vitest** for unit testing
- **Playwright** for E2E testing
- **ESLint** and **Prettier** for code quality

## Development Guidelines

See `.cursor/skills/app-modules/SKILL.md` for detailed guidelines on:

- Module structure and placement
- Component organization
- Testing practices
- i18n usage
- Data fetching patterns
