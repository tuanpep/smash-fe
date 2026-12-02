# Factory: Development and Delivery Flow

This document describes the stage-based flow for delivering features in the Smash frontend.

## Stage Flow

Each feature or fix follows a linear progression through these stages:

1. **Product Brief** - High-level description of the feature or problem
2. **Spec** - Detailed technical specification with acceptance criteria
3. **Threat Note** (for risky changes only) - Risk assessment, rollback plan, and safeguards
4. **Test Plan** - Testing strategy and test cases
5. **Implementation** - One cloud agent PR per task
6. **CI** - Automated checks (lint, type-check, tests, build)
7. **Review** - Human code review
8. **Merge** - Human merge after approval
9. **Release** - Deployment to production

## Task Ledger Convention

Track handoffs and ownership using PR comments. Each stage transition creates one comment with:

- **Stage**: Current stage name
- **Owner**: Person or agent assigned
- **Start time**: ISO 8601 timestamp
- **Model**: For agent tasks, the model used (e.g., claude-sonnet-4.5)
- **Cost cap**: Budget limit for the agent
- **Spend**: Actual cost incurred

### Example Task Ledger Comment

```markdown
---
**Stage:** Implementation  
**Owner:** cloud-agent-abc123  
**Start:** 2026-12-02T10:30:00Z  
**Model:** claude-sonnet-4.5  
**Cost cap:** $5.00  
**Spend:** $3.42  
---
```

### Example Handoff

```markdown
---
**Stage:** Review  
**Owner:** @tuanpep  
**Start:** 2026-12-02T14:15:00Z  
---
```

## Implementation Guidelines

### One PR per Task

Each task gets its own pull request with:

- Focused changes addressing one feature or fix
- Conventional commit format
- PR template filled out completely
- All CI checks passing
- Evidence of acceptance criteria being met

### Branch Naming Convention

All feature branches must follow the format:

```
feat/<task-id>-<slug>
```

Where:

- `<task-id>` is the issue or task identifier (e.g., `123`, `ABC-456`)
- `<slug>` is a short kebab-case description (e.g., `add-loading-indicator`)

Examples:

- `feat/42-add-user-profile`
- `feat/SMASH-123-implement-search`

### Local Gates (build-first)

Before a PR exists:

1. **pre-commit** (husky + lint-staged): `eslint --fix` and `prettier --write` on staged files
2. **pre-push**: `bun run check` (format, stylelint, typecheck, lint, unit tests, i18n, build). E2E stays in CI only.
3. Open a PR only after `bun run check` passes (`bun run pr` / `scripts/open-pr.sh`).

### Cloud Agent PRs

When a cloud agent creates a PR:

1. The agent creates a feature branch following the naming convention
2. The agent commits changes with descriptive messages
3. The agent runs `bun run check` locally and fixes all failures
4. The agent pushes the branch (pre-push re-runs `check`)
5. The agent opens a PR using the template (`bun run pr` or equivalent)
6. The agent waits for CI results (all checks are blocking; Gatekeeper waits for green CI)
7. The agent adds a task ledger comment with cost information
8. Gatekeeper reviews per the anti-loop policy; a human merges

### CI Requirements

All PRs must pass:

- Type-check (TypeScript)
- Lint (ESLint)
- Format check (Prettier)
- Style lint (Stylelint)
- Unit tests (Vitest)
- Build (Next.js)
- E2E tests (Playwright)

### Review Process (anti-loop)

- Gatekeeper reviews only when CI is green.
- Tier S and M: one Gatekeeper pass. Tier L: two passes.
- Later passes cover only new commits and only blocking findings.
- Advisory findings never block merge readiness.
- Docs, formatting, lockfile, and dependency patch-bump-only changes need only CI (no Gatekeeper review required).
- After the pass cap, Factory Lead decides and reports (no further review loops).
- Every cloud agent task must run `bun run check` locally and fix all failures before opening a PR.

Human / Gatekeeper reviewers check:

- Code quality and maintainability
- Adherence to project conventions
- Security implications
- Test coverage
- Documentation updates
- Blocking findings only on later passes (new commits)

### Merge Process

**Only humans merge pull requests.**

After approval:

1. Reviewer approves the PR
2. Reviewer or author merges (squash merge preferred)
3. Feature branch is deleted automatically
4. Changes flow to `main`

## Risky Changes

Changes that require a **Threat Note** stage:

- Database schema changes
- Authentication or permission changes
- Dependency major version upgrades
- Breaking API changes
- CI/CD workflow changes
- Changes affecting data persistence or state

The threat note documents:

- What could go wrong
- Impact severity and likelihood
- Mitigation strategies
- Rollback procedure
- Monitoring plan

## Cost Tracking

For cloud agent work, track costs at the task level:

- Set a cost cap before starting
- Monitor spend during execution
- Record actual spend in the task ledger
- Review cost efficiency in retrospectives

## Tools and Automation

- **Cloud agents** - Autonomous code generation
- **GitHub Actions** - CI pipeline
- **Playwright** - E2E testing
- **Cursor hooks** - File edit and command guards

## Best Practices

1. **Keep PRs small** - Easier to review and safer to merge
2. **Use the template** - Ensures consistent documentation
3. **Provide evidence** - Screenshots, test output, logs
4. **Document risks** - Better to over-communicate than under
5. **Track costs** - Optimize agent efficiency over time
6. **Review before merge** - Humans make the final call

---

This flow balances speed with safety, allowing autonomous agents to contribute while maintaining human oversight at critical decision points.
