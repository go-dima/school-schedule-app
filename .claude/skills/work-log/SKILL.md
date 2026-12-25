---
name: work-log
description: Use whenever work on a GitHub issue in this repo changes state - planning done, implementation starts, a PR opens, a PR merges, an issue is dropped - to keep the issue's board Status, labels, PR links and comments current. Called from each step of the issue-loop skill; also use it alone when the user asks to update, link or close issues.
---

# Work log

Goal: the GitHub issue and the "School Schedule" project board always show
where the work is. Nobody has to read chat to know an issue is being planned,
built, reviewed or shipped.

## When to Use

- At every state change in the `issue-loop` skill (table below).
- When the user asks to update, link, label or close issues.

## When NOT to Use

- Issues nobody is working on: leave their Status and labels alone.

## Tools

- Board Status: `.claude/skills/work-log/status.sh <issue#> <status>`
  (`backlog`, `ready`, `in-progress`, `in-review`, `done`, `rejected`). It adds
  the issue to the board when missing. Needs the gh `project` scope
  (`gh auth refresh -s project`).
- Labels: `gh issue edit <N> --add-label ... --remove-label ...`. Label names:
  `docs/agents/triage-labels.md`.
- Comments: `gh issue comment <N> --body "..."`.

## State changes

| When (issue-loop step)                                                                                        | Board Status      | Labels                                       | Issue comment                                                                       |
| ------------------------------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------- | ----------------------------------------------------------------------------------- |
| Planning starts (1)                                                                                           | `in-progress`     |                                              |                                                                                     |
| Planning done, before the user approves implementation (3, after the adjustments; with `to-spec` when it ran) | `ready`           | add `ready-for-agent`, remove `needs-triage` | The plan in short: TLDR, user decisions, PR shape (or the spec, when `to-spec` ran) |
| Implementation starts (4)                                                                                     | `in-progress`     |                                              | `Working in worktree <path>, branch <branch>, from origin/main <sha>`               |
| PR opens (5)                                                                                                  | `in-review`       |                                              | `In review: #<PR>` (and the stack, e.g. `stack #393: #387 → #391 → #392`)           |
| Branch updated from main (merge commit, any time before merge)                                                | unchanged         |                                              | `Updated from main <main sha> (merge <sha>)`, plus conflicts resolved, if any       |
| A "discuss" item sends work back (7)                                                                          | stays `in-review` |                                              | Only when the scope changes: what changed and why                                   |
| PR merged (8)                                                                                                 | `done`            |                                              | Close with `gh issue close <N> --comment "Done in #<PR> (merged as <sha>)."`        |
| Dropped or superseded                                                                                         | `rejected`        | `wontfix` when it will not be done           | Close with `--reason "not planned"` and the reason (or `Duplicate of #M`)           |

One issue, several PRs (a stack layer per issue is the norm): the issue moves
to `in-review` when its own PR opens and to `done` when that PR merges.

The worktree and branch in the start comment tell anyone where the work
lives on disk and on GitHub. A stacked layer names its base branch instead of
`origin/main`. Updating from `main` is a merge commit (never a rebase), so
the logged shas stay valid.

## Linking PRs to issues

- The PR body says `Refs #N` (the `pr-body` skill's TRACK section). GitHub
  shows it in the issue's timeline.
- The issue gets the `In review: #<PR>` comment, so the link reads from both
  sides.
- No closing keywords (`Closes/Fixes/Resolves #N`) unless the user asks:
  stacked PRs merge into a branch, not `main`, so GitHub would not close the
  issue anyway, and issues close only after merge, by hand, with the comment
  above.

## Rules

- Close an issue only after its PR merged. Never when the PR opens.
- Write a state change as soon as it happens, not in a batch at the end.
- Report the changes to the user in one line (e.g. `#269, #341, #329 → In review`).
