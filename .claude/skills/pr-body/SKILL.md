---
name: pr-body
description: Use when opening a pull request in this repo (`gh pr create`, `gh stack submit`), or when writing or updating a PR body/description (`gh pr edit --body`). Defines the repo's PR sections (TLDR, WHAT, Flow, CHANGED, CHECK, TRACK), the mermaid flow diagram, the optional screenshot review checklist for UI changes, and the attribution footer.
---

# PR body

Goal: every PR in `go-dima/school-schedule-app` gets a body in the same shape,
with a per-change flow diagram, and (for UI changes) screenshots a reviewer can
approve item by item.

## When to Use

- Opening a PR: `gh pr create`, `gh stack submit`, a new stack layer.
- Rewriting a PR body after new commits, review fixes or new screenshots.

## When NOT to Use

- Commit messages, issue bodies, review comments.

## Sources of the format

- `.github/pull_request_template.md` is the one skeleton: TLDR, WHAT, Flow,
  CHANGED, CHECK, TRACK. Start every body from it; add the attribution
  footer below TRACK.
- PR #334 is the reference for the visual review; #364 and #368 for a
  stacked series.
- `mattpocock-skills:pr` (when installed) is the reference for how to fill
  the sections: the smallest visual that makes the point, before/after
  evidence, and merge danger. Its sections map onto ours:

  | `pr` skill              | This template                      |
  | ----------------------- | ---------------------------------- |
  | Summary (visual)        | Flow                               |
  | Evidence (before/after) | CHECK results, Visual review       |
  | Merge Danger            | CHECK: `Door:` and `Blast radius:` |

  Keep our section names and order; borrow its guidance, not its headings.

## Writing rules

- Short, simple sentences, one action each, active voice (ASD-STE100 style, as
  the template says). Keep code names as they are: `useUiMode`, `router.tsx`.
- Title: imperative, user-facing, under ~70 chars. Add the issue and layer when
  stacked: `One antd theme blue via cssVar (#304, 1/2)`.
- **TLDR**: one or two sentences, what the PR ships.
- **WHAT**: one bullet per main change, with file names.
- **Flow**: see below. Skip only for docs-only or one-line changes.
- **CHANGED**: what a user now sees or does. `No user-visible change.` if none.
- **CHECK**: what the reviewer must make sure of, each bullet starting with
  "Make sure ...". Then the evidence: what passed (`npm test` count,
  `npm run lint`, `tsc --noEmit`, `npm run test:visual -- --base <ref>`
  result) and what was not run or not tested. Then `Preview:` with the
  Vercel branch URL (`https://school-schedule-app-git-<branch>-<team>.vercel.app`,
  the `previewUrl` in the Vercel bot's PR comment). It always serves the
  branch's latest deploy, so the body never goes stale; the bot's own comment
  carries the per-commit deploys, so do not add one. Screenshots are the best
  evidence for a visual change; a test that failed before and passes after is
  the next best (name it). Then merge danger:
  - `Door:` two-way (cheap to revert) or one-way (a migration, a data
    delete, a public contract), with one line why.
  - `Blast radius:` one word (e.g. `none`, `layout`, `mobile`, `auth`), then
    what could break: layout shift, other pages using the shared piece,
    mobile widths, RTL order.
- Bug fixes may add `## Root cause` and `## Fix` after TLDR (see #338).
  Migrations: put the "apply `migrations/NNN_*.sql` first" warning at the top
  as a `>` quote; the user runs migrations, never the agent.
- **TRACK**, as in the template:
  - `Closes: #N`. GitHub links the PR in the issue's Development panel, for
    stacked layers too. It closes the issue on merge only when the PR merges
    into `main`; for a layer merged into its parent branch, the `work-log`
    skill closes the issue by hand if it is still open. No issue:
    `Closes: none`.
  - Stacked PRs: `Stack: layer i of k`, `Branch: head → base`,
    `Depends on: #N`, `Next layer: #M or none`. Also start the body with
    `Stacked on #N; part i/k.` when the base is not `main`.
    Not stacked: `Stack: not stacked`.
- **Footer**: the attribution your harness gives you, verbatim. Today:

  ```
  🤖 Generated with [Claude Code](https://claude.com/claude-code)

  https://claude.ai/code/session_<id>
  ```

## Flow diagram

Pick the smallest view that makes the point (`mattpocock-skills:pr`): the
default is a mermaid `graph TD`; use a `diff` sketch of a component or file
tree, or a short call tree, when that shows the change more clearly. Put a
one-line caption above it.

The default: a mermaid `graph TD` of what this change touches and how it flows (Qodo style).
Derive it from the diff, not from memory:

```bash
git diff --stat <base>...HEAD
git diff <base>...HEAD -- <file>   # for the files that matter
```

Rules:

- 4 to 12 nodes. All labels quoted: `A["Router eager CSS imports"]`.
- One chain per concern: each independent change is its own left-to-right
  path, top to bottom. No crossing spaghetti.
- A node is a module, file group or user-facing step, named as in the code.
  For names, use the layers in `docs/app-flow.md` (generated by
  `scripts/gen-app-flow.ts`: Routing, Pages, Components, Hooks, Contexts,
  Services, API). That chart is the whole app; the PR diagram is only this change.
- Mark nodes this PR adds or changes: end the label with `(new)` or
  `(changed)`. Unmarked nodes are context.
- Decisions are `{"Question?"}` with labelled edges `-- "Yes" -->`.

Example:

```mermaid
graph TD
  A["Router eager CSS imports"] --> B["Page CSS, leak removed (changed)"] --> C["FilterField and FiltersBar (changed)"] --> D["antd Space"]
  E["stylelint config (new)"] --> F["lint:css and lint-staged (changed)"] --> G["src CSS files"]
```

## UI changes: visual review (optional)

Use your judgement; always do it when the user asks. Add it when a PR changes
how a UI element looks or where it sits. Format: see [Visual review format](#visual-review-format).

1. **List the items.** One item per changed element, numbered `01`, `02`, ...
   Each says the screen, how to open it (route, role, clicks), and `file:line`.
   Order changes: give the order in reading order, first = rightmost (RTL).
   Check it in the shot; RTL flips what the DOM order suggests.
2. **Shoot.** Storybook + Playwright, with [shoot.mjs](shoot.mjs) (usage at its
   top). Build Storybook for the base ref (a temp worktree) and for the branch.
   `npm run test:visual -- --base <ref>` lists which stories changed; start from
   that list. Give each shot enough context to judge alignment: the whole
   footer with the modal edges, not only the buttons (`pad` in the shot list).
3. **Name** `NN-<screen>-<component>-<before|after|fixed>.png`.
   `fixed` is a later fix after review; keep the old `after` as "(superseded)".
4. **Host** on the orphan `pr-assets` branch (no shared history with main; its
   `vercel.json` disables deploys, keep it) under `pr-<N>/`:

   ```bash
   git fetch origin pr-assets
   git worktree add <scratch>/pr-assets -B pr-assets origin/pr-assets
   cp <shots>/*.png <scratch>/pr-assets/pr-<N>/
   git -C <scratch>/pr-assets add pr-<N> && git -C <scratch>/pr-assets commit -m "PR #<N> screenshots"
   git -C <scratch>/pr-assets push origin pr-assets   # rejected? pull --rebase, push again
   ```

   Normal commit and push only, never force. URL:
   `https://raw.githubusercontent.com/go-dima/school-schedule-app/pr-assets/pr-<N>/<file>?v=<k>`.
   Bump `v` each time you replace a file (raw URLs are cached).

5. **Layout.** Wide shots (> 500px): Before stacked above After. Narrow
   (mobile) shots: side by side in a two-column table.
6. **Review boxes** under each item: `- [ ] ✅ Approve NN` and
   `- [ ] ↩️ Revert / discuss NN`. Read the ticks later with
   `gh pr view <N> --json body -q .body | grep -E '^\s*- \[x\]'`.
7. **Group by role** in `<details><summary>Admin</summary> ... </details>`,
   then Staff, Parent, and Child/Student when relevant. An item seen by more
   roles goes under the first role that reaches it, with "also: Staff".
8. When you update the body later, keep the user's ticks: start from
   `gh pr view <N> --json body -q .body`, never from your local draft.

## Visual review format

Put it after CHECK. Intro, then one `<details>` block per role.

```markdown
## Visual review

Tick one box per item. Before = `<base ref>`, after = this branch. Shots come
from Storybook, desktop 1280px, mobile 375px. Orders are in reading order
(first = rightmost). Images: `pr-assets` branch, `pr-<N>/`.

<details><summary>Admin</summary>

- **01** <Screen>: <component> (<how to open: route, role, clicks>) — `src/<file>.tsx:<line>` — before: <a, b> → after: <b, a>
  - [ ] ✅ Approve 01
  - [ ] ↩️ Revert / discuss 01

  **Before**

  ![01-<screen>-<component>-before.png](https://raw.githubusercontent.com/go-dima/school-schedule-app/pr-assets/pr-<N>/01-<screen>-<component>-before.png?v=1)

  **After**

  ![01-<screen>-<component>-after.png](https://raw.githubusercontent.com/go-dima/school-schedule-app/pr-assets/pr-<N>/01-<screen>-<component>-after.png?v=1)

</details>

<details><summary>Staff</summary>

</details>

<details><summary>Parent</summary>

- **02** <Mobile screen>: <component> (phone: <how to open>) — `src/<file>.tsx:<line>`
  - [ ] ✅ Approve 02
  - [ ] ↩️ Revert / discuss 02

  | Before                                                                                                                                      | After                                                                                                                                     |
  | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
  | ![02-...-before.png](https://raw.githubusercontent.com/go-dima/school-schedule-app/pr-assets/pr-<N>/02-<screen>-<component>-before.png?v=1) | ![02-...-after.png](https://raw.githubusercontent.com/go-dima/school-schedule-app/pr-assets/pr-<N>/02-<screen>-<component>-after.png?v=1) |

</details>
```

Notes:

- Leave a blank line after `<summary>…</summary>` and before `</details>`, or
  GitHub does not render the markdown inside.
- Wide shot (> 500px): Before above After. Narrow shot: the table.
- After a review fix: add `**Fixed:** <what changed, file:line>`, keep the old
  shot as `**After (superseded)**`, add `**Fixed**` with the `-fixed.png`, and
  reset both boxes for that item (e.g. `✅ Approve fix 01`).
- Items with no shot (no story opens that modal): say so in the item and give
  the file:line, so the reviewer can check it in the app.

## Before `gh pr create` / `gh pr edit`

Write the body to a file and pass `--body-file`. Then check:

- [ ] TLDR, WHAT, Flow, CHANGED, CHECK, TRACK filled; no template comments left.
- [ ] CHECK has evidence and `Door:` / `Blast radius:`.
- [ ] Flow diagram: 4 to 12 nodes, quoted labels, renders (open the PR page,
      or `npx -y @mermaid-js/mermaid-cli -i flow.mmd -o flow.svg`).
- [ ] Every image URL returns 200:
      `grep -o 'https://raw.githubusercontent[^)]*' body.md | xargs -n1 curl -s -o /dev/null -w '%{http_code} %{url_effective}\n'`.
- [ ] `Closes: #N` for the PR's issue (or `Closes: none`).
- [ ] `Preview:` line with the Vercel branch URL.
- [ ] Stacked: `Stacked on #N; part i/k.` and the TRACK stack lines.
- [ ] Attribution footer from your harness, last.
