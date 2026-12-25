---
name: issue-loop
description: Use when taking a GitHub issue in this repo from "start on #N" to merged, when coordinating plan, review, implementation and PR subagents for an issue, when writing or adjusting `plans/<N>.md`, when reading the user's approve/discuss ticks on a PR, or when cleaning up after a merge (closing the issue, removing worktrees and branches).
---

# Issue loop

Goal: every issue in `go-dima/school-schedule-app` goes through the same
eight steps (chart below), with the user deciding the big questions and the coordinator
keeping its own context lean. Practised on #302 to #307, #334 and the
#344 to #377 stacks.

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
- **Intent reviewer**: cheap Haiku agent, clean context. It sees only the
  issue and the PR, never the plan or the chat.

## The loop

```mermaid
graph TD
  A["User: work on #N (or a batch)"] --> B["1. Plan: plans/N.md from fresh origin/main"]
  B --> B2{"Big decision?"}
  B2 -- "Yes" --> B3["Ask the user, one at a time, with a pick"] --> B
  B2 -- "No" --> C{"2. Big plan?"}
  C -- "No" --> C1["Haiku review, clean context"]
  C -- "Yes" --> C2["User runs /egm:egm-review plans/N.md"]
  C1 --> D["3. Adjustments (authoritative)"]
  C2 --> D --> D2["Spec via /mattpocock-skills:to-spec, posted on #N"]
  D2 --> E["4. Implement: worktree + gh stack, per-layer checks"]
  E --> F["5. Open PRs with the pr-body skill"] --> G["6. reviewer subagent and clean-context intent review, fixes merged up"]
  G --> H["7. User review: approve / discuss per item"]
  H -- "Discuss" --> I["Discuss in chat, then fix, merge up, reshoot"] --> H
  H -- "All approved + user says go" --> J["8. Merge in stack order, close issues, clean worktrees"]
```

Every state change below is logged on the issue with the `work-log` skill
(board Status, labels, PR links, comments).

### 1. Plan

Work log: issue → `in-progress`.

Start from a freshly fetched `origin/main`. The plan is precise to the
change: exact files, lines and counts, no generic steps. The planner writes
`plans/<N>.md` with these sections, in order:

1. **TLDR**.
2. **Files / changes**: verified paths and counts (grep, not memory).
3. **Tests**: unit tests to add or change.
4. **Stories / visual**: Storybook stories touched, expected visual diffs.
5. **Risks**.
6. **Verify**: commands and manual checks.
7. **PR shape**: stacked layers; each layer is safe to deploy alone.
8. **Open questions**: each with a recommended default.

When the change touches HTML, CSS or client-side JS and the
`modern-web-guidance` skill is present, the planner runs it first (one search
per UI pattern or platform feature) and cites what it used in the plan. The
implementer runs it again for anything the plan did not cover.

Big decisions go to the user **one at a time**. For each: what it is (one
sentence), why it matters, its effect, the options, the best-practice pick.

### 2. Review with clean context

- **Small or mechanical plans** (refactor, cleanup, a bug fix with a known
  cause): a Haiku agent reads the plan against `origin/main` (paths exist,
  counts match, nothing missed) and appends `## Review (clean context)`.
- **Big plans** (a new feature, several components, a data or migration
  change, or an open design trade-off): `/egm:egm-review plans/<N>.md` when
  the egm plugin is present. It is user-invoked only
  (`disable-model-invocation`), so the coordinator says why it recommends it
  and asks the user to run it. Its findings feed step 3 like the Haiku
  review.

### 3. Adjust

The coordinator appends `## Adjustments after review`. This section is
authoritative: it wins over earlier sections. Mark user decisions
`USER DECIDED`.

Then finalize the spec with `mattpocock-skills:to-spec` when it is present.
It is user-invoked only (`disable-model-invocation`), so ask the user to run
`/mattpocock-skills:to-spec`. Publish the spec on issue #N (a comment, or
the issue body when the user asks), not as a new issue. The spec has no file
paths (its rule); the exact paths stay in `plans/<N>.md`, which the
implementer follows.

Planning is done here, before the user approves implementation. Work log:
issue → `ready`, add `ready-for-agent` (remove `needs-triage`), and comment
the plan in short (or the spec).

### 4. Implement

Work log: issue → `in-progress`.

The trunk is `main`. The implementer works in a new worktree branched from a
freshly fetched `origin/main`; the first stack layer starts there too:

```bash
git fetch origin
git worktree add <path> origin/main -b <branch>
```

A batch of issues becomes one stack, one PR per issue, in the order the
user gives. Stack the next layers with `gh stack` (`gh stack init`;
`gh stack link <PR#> <PR#> ...` must list every PR of the stack). Write code
against main's tooling: import with the `@/` alias (`@/primitives/...`, `@/components/...`).
Per layer, all must pass:

```bash
npx tsc --noEmit
rm -rf storybook-static  # else lint scans the built Storybook
npm run lint            # eslint + stylelint (lint:css)
npm run check:vh        # no bare vh units
VITE_SUPABASE_URL=http://localhost VITE_SUPABASE_ANON_KEY=x npx vitest run
npm run build
npm run build-storybook
VISUAL_WIDTHS=375,768,1280 npm run test:visual -- --base <layer below>   # origin/main for layer 1
```

Explain every visual diff (expected, and why). An unexplained diff blocks.
A visible change gets before/after screenshots (see `pr-body`).

#### Design guidelines

- **Lego style**: primitives (`src/primitives`) and elements are reusable
  blocks that pages compose. Prefer unifying two near-identical looks into
  one shared style or component, even if the view changes; show the change
  with before/after shots.
- **Simplicity**: simple logic, simple components, simple CSS. Do not chase
  a zero visual diff by re-encoding accidental (leaked) styles.
- **antd overrides win by specificity**: antd's cssinjs selectors carry one
  class (`:where()` hashing), so an app rule with two or three classes wins
  without `!important` and without relying on CSS load order.

### 5. Open PRs

Write each body with the `pr-body` skill. Work log: issue → `in-review`,
comment `In review: #<PR>` (and the stack). `Refs #N`; never closing keywords
(`Closes/Fixes/Resolves`). Screenshots go to the `pr-assets` branch.

### 6. Review the PR

Run the `reviewer` subagent on each PR. The implementer fixes its findings.

Also run an **intent review** on each PR, as soon as it is open. Use a Haiku
agent with clean context: give it only the issue (body and comments) and the PR
(`gh pr view`, `gh pr diff`), not the plan or the chat. It checks each
acceptance criterion and the issue's "Why" (met, partly, not met, with
`file:line`), and lists what the PR adds that the issue did not ask for and
what the issue asked for that the PR leaves out. A deviation that an issue
comment explains counts as explained. The coordinator relays mismatches to
the user before step 7. For a stack, review every layer against its own issue.

A fix on a lower layer is merged up into the layers above (merge commit, no
force-push). A restack goes ahead only with the user's approval, and then
pushes with `--force-with-lease`.

### 7. User review

When the user has set up a review page (an artifact with one tab per PR and
an approve / discuss verdict per item), they review there: read the verdicts
from its database and keep it current after every fix or reshoot.
Otherwise the user ticks `Approve NN` / `Revert / discuss NN` in the PR
body. Read them:

```bash
gh pr view <N> --json body -q .body | grep -E '^\s*- \[x\]'
```

Discuss each "discuss" item in chat **before** changing code. After the
fix: merge it up the stack, reshoot, update the PR body. Keep the
user's ticks when you rewrite the body (start from the live body).

### 8. After merge

Merge only on the user's explicit "go". Then:

1. Work log: issue → `done`; close it with a comment linking its PR and
   merge commit. Only after merge, never when the PR opens.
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
- **Skills when present**: `modern-web-guidance` before HTML/CSS/client JS
  work; `/egm:egm-review` (user-run) for big plans;
  `/mattpocock-skills:to-spec` (user-run) to finalize the spec; `pr-body` for
  PR bodies; `work-log` at every state change.

## Common mistakes

| Mistake                                                   | Instead                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------ |
| Several decisions in one message                          | One decision per message, with a pick                              |
| Plan counts from memory                                   | grep and count; the Haiku review checks them                       |
| `Closes #N` in a PR body                                  | `Refs #N`; close after merge                                       |
| Issue still in Backlog while work runs                    | `work-log` at each step                                            |
| Changing code on a "discuss" tick                         | Discuss in chat first                                              |
| Skipping the intent review because the code review passed | Run both: one checks the code, the other checks the issue's intent |
| Rebasing a lower-layer fix up                             | Merge it up; restack only with approval                            |
| `!important` or load order to beat antd                   | Two or three classes (specificity)                                 |
| Preserving leaked styles to keep pixels                   | One shared simple style; show before/after                         |
| Deleting a branch after merge without checking            | Diff its files against the PR head (`refs/pull/<N>/head`)          |
