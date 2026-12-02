## Summary

<!-- Brief description of what this PR does and why -->

## Linked Spec/Task

<!-- Link to the issue, task, or specification this PR implements -->
<!-- Example: Closes #123, Relates to TASK-456 -->

## Assumptions

<!-- List decisions and assumptions made without asking for clarification -->

## Acceptance Criteria with Evidence

<!-- For each acceptance criterion, provide evidence that it was met -->
<!-- Quote relevant command output, include screenshots for UI changes -->

### Criterion 1

<!-- Description -->

**Evidence:**

```
<!-- Paste command output or describe verification -->
```

### Criterion 2

<!-- Description -->

**Evidence:**

```
<!-- Paste command output or describe verification -->
```

## Risk and Rollback

<!-- Describe potential risks and how to rollback if needed -->

**Risk level:** <!-- Low / Medium / High -->

**Rollback plan:**

<!-- How to revert this change if something goes wrong -->

## Checklist

- [ ] `bun run check` passed locally before opening this PR (quote output)
- [ ] CI is green (all checks pass) before Gatekeeper review
- [ ] Tests not skipped or deleted
- [ ] No new dependencies added (or approved if added)
- [ ] Conventional commit format used
- [ ] PR is focused and addresses one concern
- [ ] Documentation updated if needed
- [ ] No secrets or credentials committed
- [ ] Review policy: Gatekeeper only when CI green; S/M one pass, L two; later passes = new commits + blocking only; advisory never blocks; docs/format/lockfile/patch-bump need CI only; after cap Factory Lead decides
