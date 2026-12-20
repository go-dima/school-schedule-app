# 0004. UI primitives layer and antd import boundary

- Status: proposed
- Date: 2026-12-18
- Issues: #307

## Context

About 70 files imported antd directly. App-wide behaviour (drawer side and width, modal defaults, card look, the loading screen) was repeated or patched per page, and nothing stopped a domain service or type from leaking into a generic building block. Each page also set its own `min-height: 100vh` and background, so short pages scrolled by the header height, and three pages had their own global `.page-loading` class.

## Decision

- **Three layers, one way:** `src/primitives` <- `src/elements` <- `src/components` and `src/pages`.
  - A **Primitive** is a generic UI building block: no scopes, roles, tracks, staff or time slots, and no imports from `services`, `elements`, `types`, `constants`, `contexts` or `hooks`. `src/primitives/index.ts` is the barrel: antd components used as they are (`Space`, `Typography`, `Tag`, ...), the app theme (`theme.ts`, ADR 0003), wrappers that carry app defaults (`AppAlert` (#310), `AppModal`, `AppTable` (#360), `AppDrawer`, `AppButton`, `PageCard`, `BottomSheet`, `ToggleGroup`, and `PageLoading` from part 2/2), the generic filter bar and search (`FiltersBar`, `FilterField`, `FilterSelect`, `TextSearch`; #308), and the shared actions (`ActionButton`, `ActionBar`, `modalFooter`, `confirmDanger`, `confirmDelete`; #339).
  - An **Element** (`src/elements`) is a small domain piece built on primitives (`TrackTag`, `DraftBanner`, `ScopeSelector`, `TeacherPicker`, `StaffPicker`, ...). New shared domain pieces go there. Elements are service-free: they get their data as props and import no `services`, `contexts`, `components` or `pages`. `constants`, `utils`, `types` and `hooks` are allowed. Pure helpers an element needs live in `src/utils` or `src/types`, not in a service (#308).
- **Lint boundary** in `.eslintrc.json`: `@typescript-eslint/no-restricted-imports` is an `error` for `antd` and `antd/*`, type imports included. Core `no-restricted-imports` is off so the two do not report twice.
  - `src/primitives/**` overrides the rule with the reverse boundary: `**/services`, `**/elements`, `**/types`, `**/constants`, `**/contexts` and `**/hooks` (each bare and with `/*`) are errors. The override restates the options rather than turning the rule off, because ESLint replaces rule options per override; `off` would drop the reverse boundary.
  - `src/elements/**` overrides the rule too: it restates the root `antd`, `@/primitives` and `@/types` rules and adds `**/services`, `**/contexts`, `**/components` and `**/pages` (each bare and with `/*`) as errors.
  - `src/components/**` and `src/pages/**` are a temporary override that lifts the antd restriction. Each follow-up PR migrates a folder and removes it from the list. Page controllers (`src/pages/*/use*Controller.ts`) import antd too and are covered by the pages entry until then.
  - Raw `<Modal>` JSX outside `src/primitives` is a lint error (`no-restricted-syntax`): use `AppModal`. The `Modal.confirm` and `Modal.info` statics stay allowed (#360). The `src/primitives/**` override restates the inline-style entries without this one.
  - `@ant-design/icons` is not restricted, except the action icons (`EditOutlined`, `DeleteOutlined`, `PrinterOutlined`, `ReloadOutlined`, `SaveOutlined`) outside `src/primitives`: use `ActionButton`, `ActionBar`, `actionMenuItem` or `ACTIONS.<action>.icon` (#339). Every override restates this path, since ESLint replaces rule options per override.
- **Import alias:** code outside `src/primitives` imports the layer as `import { BottomSheet } from "@/primitives";` (the `@/*` -> `src/*` alias in `tsconfig.json`, `vite.config.ts`, `vitest.config.ts` and `.storybook/main.ts`). A relative import of `primitives` (`../primitives`, `../../primitives/theme`, ...) is a lint error with the message "Import from @/primitives.", in every folder including the `src/components/**` and `src/pages/**` overrides, which restate the rule with only this pattern instead of `off`. Files inside `src/primitives` keep relative imports between siblings. `src/types` and `src/services` follow the same rule (#308): import them as `@/types` and `@/services`; a relative path to either is a lint error ("Import from @/types." / "Import from @/services."), and files inside each keep relative imports of their own folder. The elements and primitives bans match `@/services` as well as relative paths.
- **Wrappers are thin:** the antd props pass through, the wrapper only sets defaults that every caller repeated. `AppDrawer` opens from the left (the side away from the RTL reading start), 400px wide, 16px body padding. `AppModal` drops its content when hidden and has no footer (form modals bring their buttons; pass `footer={modalFooter()}` for antd's OK/cancel); its `app-modal` root class carries the form look inside dialogs (bold labels, 16px between fields, a switch's gap) in `AppModal.css`, so no page CSS styles `.ant-modal` (#360). `AppTable` is the data table: small, with the app's pager (size changer, quick jumper, "1-20 מתוך 45 {noun}", plus the unfiltered total when filtered), `onRowClick` (the row is a tab stop and opens on Enter or Space too), and `variant="card"` for a table in a `PageCard`; the table look lives in `AppTable.css`, not in page CSS (#360). `PageCard` adds the rounded, shadowed page card. `AppButton` is the app's button: every antd prop passes through; a one-off colour uses antd's colour presets (`color` + `variant`) at the call site.
- **One look and one order for actions** (#339): `src/primitives/actions.tsx` holds `ACTIONS` (icon, type, danger and label key per action: save, approve, print, refresh, edit, delete, reject, cancel) and `ACTION_ORDER`. `ActionButton action="..."` renders one action; `ActionBar` renders several in `ACTION_ORDER` (first = rightmost in RTL), so callers say which actions, never where. `ActionBar footer` and `modalFooter(extra?)` own the `.form-footer` group (left edge, primary first, then delete, cancel, any warning). Destructive confirms use `confirmDanger` (red OK, rightmost); delete and remove confirms use `confirmDelete` on top of it, which owns the shared title ("... {verb} את {entity}?") and OK label. Cancel keeps antd's localised default label.
- **The shell owns page layout** (part 2/2): `.app-layout-content` in `src/layouts/layouts.css` owns the page height and background and is a flex column, so a page state can take `flex: 1`. Pages no longer set a root `min-height` or background. One `PageLoading` primitive replaces the per-page `.page-loading` classes and the inline loaders; `fullScreen` is for the screens outside the shell. `.auth-page` stays full height because it renders outside the shell.
- Viewport heights use a `100vh` line followed by a `100dvh` line, so browsers without `dvh` keep the first. `scripts/check-vh.ts` enforces it with no exempt files.

## Alternatives rejected

- **A custom ESLint plugin:** more code to own for what one built-in rule with overrides does.
- **`eslint-plugin-boundaries`:** a new dependency and its own config language for three layers.
- **Convention only:** the reason antd spread to 70 files; nothing would stop it again.

## Consequences

- A new antd component is added to the barrel before use outside `src/primitives`.
- The temporary overrides list is debt: until it is empty, components and pages can still import antd.
- The ToggleGroup CSS classes are now `.toggle-group*` (were `.toggle-filter-group*`).
