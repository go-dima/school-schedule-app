# 0007. Primitives mode and one look

- Status: proposed
- Date: 2026-12-25
- Issues: #379 (stack: #233)

## Context

The mobile layers that follow (`AppModal`, `AppDrawer`, `TextSearch`, `FiltersBar`, `AppTable`) need primitives that look and behave differently on a touch device, without changing a single caller. A primitive cannot import the app's `UiModeProvider`: `src/primitives` bans `contexts`, `hooks`, `services` and `types` imports (ADR 0004). The mobile look also must not become a second design: ADR 0003 gives one theme, and a phone user and a desktop user see the same app.

## Decision

- **Primitives own the mode (S2).** `src/primitives` defines `PrimitivesMode` (`"desktop" | "mobile"`, the same two values as the app's `UiMode`), `usePrimitivesMode()` and `PrimitivesModeProvider`. The default is `desktop`, so a primitive outside a provider behaves as today, and the hook never throws. The app fills the mode from `UiModeProvider` in one place (the provider mount in `App.tsx`) in the last layer of the stack; until then nothing provides it, so every primitive stays desktop. A primitive reads `usePrimitivesMode`, never `useUiMode`. The context value reaches portals, so a sheet or modal sees the mode too.
- **Mode decides structure and behavior; the container decides layout (S6).**
  - The mode decides what a primitive _is_ on a touch device: dialog and drawer become a sheet, filters move into a sheet, a table becomes cards, a choice saves on tap instead of on confirm. It follows the app's UI mode: the detected device, or the profile-menu override (ADR 0001, ADR 0002). Desktop mode never changes with the window width.
  - The container (ADR 0005) decides the layout _inside_ that structure: the number of card columns (1, 2, 3 at under 600px, 600px and 900px; to be measured when the cards land), stacking, a sheet's width cap. A sheet is a portal, so what is inside it brings its own container.
- **One look (S7).** Mobile changes the shell, the density (`--touch-target`, 44px) and the structure. It never changes colours, fonts, radius or the spacing scale: same theme (ADR 0003), same components.
- **Extend, do not twin (S8).** A mobile form of an existing thing goes inside that primitive; callers do not change. A new component exists only where the flow differs. A mobile variant reuses components and i18n keys; a new string goes in `src/locales/he.json`.
- **Storybook.** The decorator in `.storybook/preview.tsx` wraps every story in `PrimitivesModeProvider` and reads two story parameters, `mode` (`desktop | mobile`) and `container` (`compact` 375px, `medium` 700px, `expanded` 1000px). The toolbar has a matching `mode` and `container` global for browsing; a parameter wins over the toolbar. The visual runner opens plain `iframe.html?id=...` URLs, so only a parameter, not a toolbar global, reaches a snapshot. With no `container` the DOM is the same as before; with one, the story sits in one extra wrapper that is a `content` container of that width (a class in `.storybook/preview.css`, not an inline style). That wrapper does not reach portals, so sheet stories rely on the mode. `Primitives/Mode` shows the probe in each combination.

## Considered: an antd `controlHeight` token for 44px controls

Not built. What is known, by how it was learned:

- **Tried.** A throwaway server-side render spike (not kept: no story, no test) showed that a nested antd `ConfigProvider theme={{ token: { controlHeight: 44 } }}` emits its own `--ant-control-height:44px` for the form controls inside it (Button, Input, Select).
- **Derived from antd's formulas, not observed.** Small is 0.75x, so 33px; large is 1.25x, so 55px. `controlHeightSM` and `controlHeightLG` would be set too (for example 36 and 48).
- **Not checked.**
  - Portal content (dropdowns, sheets) rendered through the nested provider.
  - Whether the token reaches #325's other targets. Judged from the repo CSS only: child tabs (`ScheduleTabsBar.css`, `height: 32px`), profile menu items (CSS padding) and table cells (`min-height: 30px`) are set in CSS, not by `controlHeight`, so they would stay on `var(--touch-target)`.
- **Two sources of 44.** The CSS var stays a literal in `index.css` (CSS cannot read a TS constant), and a token would be a second one.
- **A visible change.** It changes every control height in mobile mode, so it needs its own screenshots with the pages it affects.

Result: recorded here, to build later as its own change. #325 stays open.

## Alternatives rejected

- **The mode as a prop on every primitive:** every caller threads it through, and the callers are what must not change.
- **Lifting the `contexts` ban for primitives:** it ends the boundary of ADR 0004; one app context today means more tomorrow.
- **Switching the mode by screen width:** it reverses ADR 0001 and swaps a sheet for a dialog mid-edit when a window resizes.
- **A mobile twin of each primitive:** two components to keep equal, and every caller picks one.

## Consequences

- Until the last layer of the stack, the app does not provide the mode, so no primitive changes and nothing is user-visible.
- A primitive that reads the mode must have a story in both modes (`parameters.mode`).
- `src/primitives` has no `useUiMode`; lint keeps it out. The two types are the same by hand; the app maps one to the other in one place.
- **Layer 3: the sheet (#380).**
  - `AppModal` and `AppDrawer` render a `BottomSheet` in mobile mode; desktop output is unchanged. On the sheet `AppModal` maps the props it knows by name and drops the rest, silently: `width`, `centered`, `style`, `styles`, `bodyStyle`, `maskStyle`, `modalRender`, `focusTriggerAfterClose`, `wrapClassName`, `mousePosition`, `transitionName`, `maskTransitionName`, `id`, `data-*`, `visible`, `destroyOnClose` (the list is in the `AppModal` doc comment). There is no dev warning, because callers pass `width` for the dialog on purpose. `BottomSheet` is at most 640px wide and centred, so the cap follows the viewport, not a Storybook `container`.
  - A sheet body has no container wrapper: nothing that opens in a sheet today queries a container, and a layer that adds such content gives its own root a container (ADR 0005).
  - Confirms stay dialogs because they are static `Modal.confirm` calls, outside the React tree, which never see the mode. The one `AppModal` that is a short warning (the duplicate-child dialog in `ChildForm`) passes `sheet={false}`.
  - Closing with the back gesture (`CloseWatcher`) and lifting above the on-screen keyboard (`visualViewport`) are progressive enhancement: a browser without them keeps the close button and the backdrop. A watcher is browser-global, so the sheet checks the DOM (`overlayLayers.ts`) and ignores the request while a dialog, a confirm, another sheet or a dropdown is open over it; Esc stays antd's own handler, and `keyboard={false}` blocks both. Neither can be tested in Chromium, so they are on the device checklist.
  - The pickers (`TextSearch` in pick mode, so the staff and student pickers) follow the mode too; the interim `picker` prop, `TextSearchPresentation` and `caps.studentPicker` are gone. Until the last layer mounts the provider, phones get the dropdown pickers again.
- **Layer 4: filters (#381).**
  - `FiltersBar` reads the mode. In mobile mode the bar keeps the page filters, the actions and a "סינון (n)" button; every other filter is in a `BottomSheet` behind that button, with "סגור" and one "נקה" (clear all) in its footer. Filters apply as they are chosen: there is no apply button. Desktop output is unchanged.
  - Where a filter goes is the bar's rule, not the caller's: a child filter goes in the sheet, an action stays on the bar. A caller states an exception with `<FilterPlace on="page" | "sheet">`, which renders its child unchanged on desktop and so never reads the mode. `label` names a control that has none of its own, in the sheet only. The bar reads markers on direct children (through fragments and arrays) only: a marker inside a custom component is not seen, and that child takes the default place.
  - The page passes `activeCount` (the filters that are in the sheet and set; the ones on the bar are visible, so not counted) and `onClearAll` (clears every filter, the visible ones too; enabled except while the bar is `disabled`, like the rest of the sheet). `clearLabel` keeps Class Management's desktop clear button where it was.
  - A person picker in the sheet opens its own sheet over it (layer 3: `push` off, the back gesture closes the top one).
  - Schedule keeps its whole bar on the page (`sheetOnMobile={false}`): its pickers and class search are the page's main controls, and group and track edit the student. The staff mobile flow is layer 7 (#264). Child management has no filters.
- **Layer 5: table to cards (#382).**
  - `DataCard` (`src/primitives`) is the one card look for a record: a title row (title, and the actions in the corner, at least `--touch-target` tall), then a label and a value per row as a `<dl>`. It has no mode, no data and no table knowledge. Title and actions come before the rows in the DOM, so no CSS reordering: the title is rightmost and the corner is the left in RTL.
  - `AppTable` in mobile mode is the same antd `Table` (same `columns`, sorting, pager, loading) with its body replaced by a grid of `DataCard`s. The first column is the card's title, the column with `key: ACTIONS_COLUMN_KEY` (`"actions"`, which all four callers already use) is the corner, every other column is a label (the column title, when it is text) and a value (the column's own `render`). A row whose value is empty (`null`, `false`, `""`, or a component that rendered nothing: `:has(:empty)` in CSS) is left out. `:has()` needs Chrome 105, Safari 15.4 or Firefox 121; below that, a component that rendered nothing shows a lone label (the `null`, `false` and `""` cases are handled in code and do not depend on it). A column with no text title has no label: its value is a bare line between the label/value lists, not a `dd` without a `dt`. The card is named by its title (`aria-labelledby`). The four callers did not change.
  - Mobile mode drops `scroll`, `variant` and the header, and the pager's quick jumper (`showQuickJumper` false, `showLessItems` true, for a 320px pager). Grouped columns (`children`) and `rowSelection` are not supported in the cards; no caller uses them. There is no sort control on a phone: the cards keep the table's default order (`defaultSortOrder`, with `multiple` weights as antd applies them: the higher `multiple` is the first key).
  - The grid has 1, 2 and 3 columns when the table's own container (a wrapper `div`, since a container query styles descendants only) is under 600px, from 600px and from 900px. Measured with the page stories at 320, 375 (1 column), 768 (2) and 1024 (3), and with Storybook `medium` (700px, 2) and `expanded` (1000px, 3).
  - **How the body is replaced (the spike).** rc-table calls `components.body` as a function only for a sticky table or one with `scroll.y`; a plain table never calls it. With `sticky` and `showHeader={false}`, antd hands that function its sorted and paged rows, renders no `<table>`, header or scroll bar for it, and keeps the pager and the loading spinner. This was checked against antd 5.27.1 / rc-table 7.51.1 in jsdom (default and multi sort, `pageSize` 2 over 5 rows) and is pinned by the `AppTable` mobile tests. The fallback, a card list that sorts and pages by itself, was not needed. rc-table warns once in dev when a column has no numeric width on this path, so mobile mode gives every column `width: 0` (no width is used).
  - Custom properties and inline styles: none. Labels are plain DOM text (the column title), not a `data-label` attribute read by a CSS variable (ADR 0006 allows one code-set custom property, for continuous values only).
  - `PendingApprovalCard` is unchanged; it can become a `DataCard` later.
- **Layer 6: class selection in a sheet (#241).**
  - `ClassSelectionDrawer` reads the mode in this one place and takes no new prop. In mobile mode, with `canSelectClasses`, a tap on a class only edits a pending choice (a tap on another class replaces it, a tap on a marked one removes it), and a sticky footer has Confirm (first child, so rightmost in RTL) then Cancel. Confirm writes through the same `onClassSelect` / `onClassUnselect` callbacks, which may now answer `false` (or throw) for a failed write: it removes what was unmarked, then adds the one new class, and on the first failure undoes the writes already made. The in-sheet note says whether the old class is back; the controller's own toast still gives the real reason. While Confirm is writing, closing (button, backdrop, Esc, back gesture) is ignored. A tap on desktop saves at once, as before. The card shows a locked class's reason as text in mobile mode (`showReason`; it never reads the mode itself), and its button is a touch target inside a sheet.
  - `useChildScheduleController` keeps `selection.toggle` (the desktop path, pinned by a characterization test) and adds `selection.select` / `selection.unselect`: explicit, they resolve `true` when the class ends as asked, never reject, and read no render state, so a remove, add, restore in a row cannot flip the wrong way. They skip a select of a class that is already saved (it would hit the unique key).
  - The day list's lesson rows become buttons when `onSlotTap` is given; a conflicting row then says why in text. `SlotPickerDrawer` is page wiring: the slot's classes (`classesInCell`) and its clashes with other slots (`replaceableConflicts`, because `getDrawerConflicts` returns nothing once the slot has a selection). The capability `canPickClasses` is `false` on mobile, like `canChooseDraft`, so nothing reaches users until #384.
  - A parent or child cannot reach picking on a phone in this layer: the committed view is read only, and the draft toggle is a layer 9 flag. The criterion is covered by the controller test (parent, child and staff save targets), the drawer tests and the stories, and checked end to end in #384.
