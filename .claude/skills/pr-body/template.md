# PR body template

Copy the skeleton, fill it, delete what does not apply. Sections in this
order. Rules for each section: [SKILL.md](SKILL.md).

## Skeleton

````markdown
Stacked on #<below>; part <i>/<k>.   <!-- only when the base is not main -->

## TLDR

<One or two sentences: what this PR ships.>

## WHAT

- <Main change, one per bullet, with file names.>

## Flow

```mermaid
graph TD
  A["<entry point>"] --> B["<changed module> (changed)"] --> C["<effect>"]
  D["<new module> (new)"] --> E["<consumer>"]
```

## CHANGED

- <What a user now sees or does. Or: No user-visible change.>

## CHECK

- Make sure <risky behaviour> still <holds>.
- Passed: `npm test` (<n> passed), `npm run lint`, `tsc --noEmit`.
- Visual diff (`npm run test:visual -- --base <ref>`): <n> stories, changed <n>, new <n>, removed <n>.
- Not run / not tested: <what, and why>.

<!-- Optional: ## Visual review (see below) -->

## TRACK

- Closes: none (refs #<issue>; close after merge)
- Tracking issue: #<issue>   <!-- and milestone, if any; delete if none -->
- Stack: layer <i> of <k>   <!-- or: not stacked -->
- Branch: `<head>` → `<base>`
- Depends on: #<below>   <!-- or: none -->
- Next layer: #<above>   <!-- or: none -->

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_<id>
````

Bug fix variant: add `## Root cause` (what, introduced by which commit/PR,
measured how) and `## Fix` (per file) after TLDR. Example: #338.

## Visual review

Put it after CHECK. Intro, then one `<details>` block per role.

````markdown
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

  | Before | After |
  |---|---|
  | ![02-...-before.png](https://raw.githubusercontent.com/go-dima/school-schedule-app/pr-assets/pr-<N>/02-<screen>-<component>-before.png?v=1) | ![02-...-after.png](https://raw.githubusercontent.com/go-dima/school-schedule-app/pr-assets/pr-<N>/02-<screen>-<component>-after.png?v=1) |

</details>
````

Notes:

- Leave a blank line after `<summary>…</summary>` and before `</details>`, or
  GitHub does not render the markdown inside.
- Wide shot (> 500px): Before above After. Narrow shot: the table.
- After a review fix: add `**Fixed:** <what changed, file:line>`, keep the old
  shot as `**After (superseded)**`, add `**Fixed**` with the `-fixed.png`, and
  reset both boxes for that item (e.g. `✅ Approve fix 01`).
- Items with no shot (no story opens that modal): say so in the item and give
  the file:line, so the reviewer can check it in the app.
