---
name: issue-loop
description: Use when taking a GitHub issue in this repo from "start on #N" to merged, when coordinating plan, review, implementation and PR subagents for an issue, when writing or adjusting `plans/<N>.md`, when reading the user's approve/discuss ticks on a PR, or when cleaning up after a merge (closing the issue, removing worktrees and branches).
---

# Issue loop

Goal: every issue in `go-dima/school-schedule-app` goes through the same
eight steps, with the user deciding the big questions and the coordinator
keeping its own context lean. Practised on #302 to #307 and #334.

## When to Use

- The user says "work on #N", "plan #N", "next issue", or gives a batch of issues.
- Any single step below (plan, review a plan, open PRs, read ticks, clean up).

## When NOT to Use

- One-line fixes the user asks for directly in chat: do them, skip the plan.

## Roles

- **Coordinator** (you, the main session): delegates research, planning,
  implementation and review to subagents. Relays results tersely. Asks the
  user the big decisions. Does not read large diffs or files itself.
- **Planner**: subagent that writes the plan.
- **Plan reviewer**: cheap Haiku agent (`scout` or `model: haiku`), clean context.
- **Implementer**: subagent in its own git worktree.
- **PR reviewer**: the `reviewer` subagent (read-only).

## The loop

### 1. Plan

The planner writes `plans/<N>.md` with these sections, in order:

1. **TLDR**.
2. **Files / changes**: verified paths and counts (grep, not memory).
3. **Tests**: unit tests to add or change.
4. **Stories / visual**: Storybook stories touched, expected visual diffs.
5. **Risks**.
6. **Verify**: commands and manual checks.
7. **PR shape**: stacked layers; each layer is safe to deploy alone.
8. **Open questions**: each with a recommended default.

Big decisions go to the user **one at a time**. For each: what it is (one
sentence), why it matters, its effect, the options, the best-practice pick.

### 2. Review with clean context

A Haiku agent reads the plan against `origin/main` (paths exist, counts
match, nothing missed) and appends `## Review (clean context)` to the plan.

### 3. Adjust

The coordinator appends `## Adjustments after review`. This section is
authoritative: it wins over earlier sections. Mark user decisions
`USER DECIDED`.

### 4. Implement

The trunk is `main`. The implementer works in a new worktree branched from a
freshly fetched `origin/main`; the first stack layer starts there too:

```bash
git fetch origin
git worktree add <path> origin/main -b <branch>
```

Stack the next layers with `gh stack` (`gh stack init`; link PRs with
`gh stack link <PR#> <PR#> ...` when needed). Write code against main's
tooling: import with the `@/` alias (`@/primitives/...`, `@/components/...`).
Per layer, all must pass:

```bash
npx tsc --noEmit
npm run lint            # eslint + stylelint (lint:css)
npm run check:vh        # no bare vh units
npx vitest run
npm run build
npm run build-storybook
npm run test:visual -- --base <layer below>   # origin/main for layer 1
```

Explain every visual diff (expected, and why). An unexplained diff blocks.

### 5. Open PRs

Write each body with the `pr-body` skill. `Refs #N`; never closing keywords
(`Closes/Fixes/Resolves`). Screenshots go to the `pr-assets` branch.

### 6. Review the PR

Run the `reviewer` subagent on each PR. The implementer fixes its findings.
A fix on a lower layer is merged up into the layers above (merge commit, no
force-push). A restack goes ahead only with the user's approval, and then
pushes with `--force-with-lease`.

### 7. User review

The user ticks `Approve NN` / `Revert / discuss NN` in the PR body. Read them:

```bash
gh pr view <N> --json body -q .body | grep -E '^\s*- \[x\]'
```

Discuss each "discuss" item in chat **before** changing code. Keep the
user's ticks when you rewrite the body (start from the live body).

### 8. After merge

Merge only on the user's explicit "go". Then:

1. Close the issue with a summary comment (what shipped, PR links). Only
   after merge, never when the PR opens.
2. Remove merged worktrees and local branches. Squash merges make
   `git log origin/main..<b>` non-empty even when everything shipped, so
   log or ancestry checks are useless. Instead compare the branch's changed
   files against the merged PR's head:

   ```bash
   git fetch origin refs/pull/<N>/head:refs/tmp/p<N>
   files=$(git diff --name-only $(git merge-base origin/main <b>) <b>)
   git diff refs/tmp/p<N> <b> -- $files | wc -l
   ```

   `0` = safe: `git worktree remove <path> && git branch -D <b>`.
   Anything else = keep the branch and report it to the user.
   Afterwards delete the temp refs: `git update-ref -d refs/tmp/p<N>`.

## Standing rules

- **RTL**: fix order by moving elements in the DOM (first DOM child =
  rightmost). Never use `direction` CSS to reorder.
- **Verify the rendered order** in a screenshot; RTL flips what the DOM suggests.
- **Never bare `git stash`** (the stash is shared across worktrees). Use a
  WIP commit instead.
- **Never force-push** without the user's approval.
- **The user runs DB migrations.** Write `migrations/NNN_*.sql`; never apply it.
- **Reuse** existing components and i18n keys before adding new ones.
- **Merge only on the user's explicit "go".**
- **Lean coordinator**: delegate, then relay results in a few lines.

## Common mistakes

| Mistake | Instead |
| --- | --- |
| Several decisions in one message | One decision per message, with a pick |
| Plan counts from memory | grep and count; the Haiku review checks them |
| `Closes #N` in a PR body | `Refs #N`; close after merge |
| Changing code on a "discuss" tick | Discuss in chat first |
| Rebasing a lower-layer fix up | Merge it up; restack only with approval |
| Deleting a branch after merge without checking | Diff its files against the PR head (`refs/pull/<N>/head`) |
