<!--
Write in short, simple sentences: one action per sentence, active voice
(ASD-STE100 style). Keep code names (`useUiMode`, `router.tsx`) as they are.
Delete what does not apply. Stacked PR whose base is not main: start the body
with "Stacked on #<below>; part <i>/<k>."
-->

## TLDR

<!-- One or two sentences: what this PR ships. -->

<!-- Bug fix: add "## Root cause" (what, introduced by which commit/PR,
measured how) and "## Fix" (per file) here. Example: #338. -->

## WHAT

<!-- The main changes, one bullet each, with file names. -->

-

## Flow

<!-- The smallest view that makes the point: a mermaid graph of the changed
flow (4 to 12 nodes, quoted labels, nodes marked "(changed)" / "(new)"), or a
diff sketch of a component/file tree. Delete for docs-only or one-line changes. -->

```mermaid
graph TD
  A["entry point"] --> B["changed module (changed)"] --> C["effect"]
```

## CHANGED

<!-- How the app behaves differently after this PR, from a user's point of view:
what a user now sees, does, or can no longer do. Write "No user-visible change"
if nothing changes for users. Skip internal refactors here. -->

-

## CHECK

<!-- What a reviewer must double-check: risky changes, behaviour that must
stay the same, and what was not tested. Start each bullet with what to
make sure of. Then what passed and what was not run. -->

- Make sure
- Passed: `npm test` (n passed), `npm run lint`, `tsc --noEmit`.
- Visual diff (`npm run test:visual -- --base <ref>`): n stories, changed n, new n, removed n.
- Not run / not tested:
- Preview: <!-- Vercel branch URL, from the Vercel bot's comment -->
- Door: <!-- two-way (cheap to revert) or one-way (migration, data delete, public contract) -->
- Blast radius: <!-- one word, then what could break -->

<!-- UI change: add "## Visual review" here (format: .claude/skills/pr-body/SKILL.md). -->

## TRACK

- Closes: #
- Tracking issue: # <!-- and milestone, if any; delete if none -->
- Stack: <!-- "layer N of M", or "not stacked" -->
- Branch: `head` → `base`
- Depends on: <!-- PR below this one, or "none" -->
- Next layer: <!-- PR above this one, or "none" -->
