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
- Labels: `gh issue edit <N> --add-label ... --remove-label ...` (see
  [Labels](#labels)).
- Comments: `gh issue comment <N> --body "..."`.

## Labels

Set them on the issue when planning is done, and the same ones (plus a
`review/*` label) on its PR when it opens.

| Kind         | Labels                                                                      | Rule                                                                                                                                                                                                                             |
| ------------ | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Triage       | `needs-triage`, `ready-for-agent`, `wontfix`, ...                           | Issues only. Names: `docs/agents/triage-labels.md`.                                                                                                                                                                              |
| Size         | `size/xs`, `size/s`, `size/m`, `size/l`                                     | One, by effort and risk, not line count: `xs` one spot (a constant, a rule); `s` one area; `m` several components or a feature slice; `l` cross-cutting or a new pattern. A mechanical move or rename of many lines stays small. |
| Type         | `bug`, `enhancement`, `documentation`                                       | One, when it fits.                                                                                                                                                                                                               |
| Area / track | `tech-debt`, `mobile`, `workflow`, a track label (e.g. `web-modernization`) | Any that fit: `tech-debt` cleanup with no user-visible gain; `mobile` mobile views and mobile mode; `workflow` agent skills, CI, repo tooling.                                                                                   |
| Review       | `review/quick`, `review/normal`, `review/deep`                              | PRs only, one: `quick` mechanical or CSS-only; `normal` logic moved, check parity; `deep` new behavior, decisions or UI.                                                                                                         |

Use labels that exist (`gh label list`). When none fits, suggest a new one to
the user (name, description, which issues get it) and create it only after
they agree.

## State changes

| When (issue-loop step)                                                                                        | Board Status      | Labels                                                                                     | Issue comment                                                                                                       |
| ------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Planning starts (1)                                                                                           | `in-progress`     |                                                                                            |                                                                                                                     |
| Planning done, before the user approves implementation (3, after the adjustments; with `to-spec` when it ran) | `ready`           | add `ready-for-agent`, a size, a type and areas ([Labels](#labels)); remove `needs-triage` | The plan, high level: TLDR, user decisions, PR shape (or the spec, when `to-spec` ran). Plans stay out of the repo. |
| Implementation starts (4)                                                                                     | `in-progress`     |                                                                                            | `Working in worktree <path>, branch <branch>, from origin/main <sha>`                                               |
| PR opens (5)                                                                                                  | `in-review`       | the issue's labels on the PR, plus one `review/*`                                          | `In review: #<PR>` (and the stack, e.g. `stack #393: #387 → #391 → #392`)                                           |
| Branch updated from main (merge commit, any time before merge)                                                | unchanged         |                                                                                            | `Updated from main <main sha> (merge <sha>)`, plus conflicts resolved, if any                                       |
| A "discuss" item sends work back (7)                                                                          | stays `in-review` |                                                                                            | Only when the scope changes: what changed and why                                                                   |
| PR merged (8)                                                                                                 | `done`            |                                                                                            | Close with `gh issue close <N> --comment "Done in #<PR> (merged as <sha>)."`                                        |
| Dropped or superseded                                                                                         | `rejected`        | `wontfix` when it will not be done                                                         | Close with `--reason "not planned"` and the reason (or `Duplicate of #M`)                                           |

One issue, several PRs (a stack layer per issue is the norm): the issue moves
to `in-review` when its own PR opens and to `done` when that PR merges.

The worktree and branch in the start comment tell anyone where the work
lives on disk and on GitHub. A stacked layer names its base branch instead of
`origin/main`. Updating from `main` is a merge commit (never a rebase), so
the logged shas stay valid.

## Linking PRs to issues

- The PR body says `Closes #N` (the `pr-body` skill's TRACK section). GitHub
  links the PR in the issue's Development panel, whatever the PR's base
  (checked: #391 on `269-hebrew-strings` links #341).
- GitHub closes the issue on merge only when the PR merges into `main`. A
  stacked layer merged into its parent branch can leave the issue open: after
  merge, check, and close it by hand with the comment in the table.
- The issue gets the `In review: #<PR>` comment, so the link reads from both
  sides in the timeline.

## Rules

- Done means merged. A green Vercel preview, an approved review or a pushed
  branch is not done; the Status stays `in-review` until the PR merges.
- Close an issue only after its PR merged (a closing keyword does this on
  merge). Never when the PR opens.
- Write a state change as soon as it happens, not in a batch at the end.
- Report the changes to the user in one line (e.g. `#269, #341, #329 → In review`).
