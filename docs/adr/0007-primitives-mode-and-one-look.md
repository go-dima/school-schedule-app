# 0007. Primitives mode and one look

- Status: proposed
- Date: 2026-12-25
- Issues: #379 (stack: #233)

## Context

The mobile layers that follow (`AppModal`, `AppDrawer`, `TextSearch`, `FiltersBar`, `AppTable`) need primitives that look and behave differently on a touch device, without changing a single caller. A primitive cannot import the app's `UiModeProvider`: `src/primitives` bans `contexts`, `hooks`, `services` and `types` imports (ADR 0004). The mobile look also must not become a second design: ADR 0003 gives one theme, and a phone user and a desktop user see the same app.

## Decision

- **Primitives own the mode (S2).** `src/primitives` defines `PrimitivesMode` (`"desktop" | "mobile"`, the same two values as the app's `UiMode`), `usePrimitivesMode()` and `PrimitivesModeProvider`. The default is `desktop`, so a primitive outside a provider behaves as today, and the hook never throws. The app fills the mode from `UiModeProvider` in one place (the provider mount in `App.tsx`) in the last layer of the stack; until then nothing provides it, so every primitive stays desktop. A primitive reads `usePrimitivesMode`, never `useUiMode`. The context value reaches portals, so a sheet or modal sees the mode too.
- **Mode decides structure and behavior; the container decides layout (S6).**
  - The mode decides what a primitive _is_ on a touch device: dialog and drawer become a sheet, filters move into a sheet, a table becomes cards, a choice saves on tap instead of on confirm. It follows touch, tablets included (ADR 0001, ADR 0002). Desktop mode never changes with the window width.
  - The container (ADR 0005) decides the layout _inside_ that structure: the number of card columns (1, 2, 3 at under 600px, 600px and 900px; to be measured when the cards land), stacking, a sheet's width cap. A sheet is a portal, so what is inside it brings its own container.
- **One look (S7).** Mobile changes the shell, the density (`--touch-target`, 44px) and the structure. It never changes colours, fonts, radius or the spacing scale: same theme (ADR 0003), same components.
- **Extend, do not twin (S8).** A mobile form of an existing thing goes inside that primitive; callers do not change. A new component exists only where the flow differs. A mobile variant reuses components and i18n keys; a new string goes in `src/locales/he.json`.
- **Storybook.** The decorator in `.storybook/preview.tsx` wraps every story in `PrimitivesModeProvider` and reads two story parameters, `mode` (`desktop | mobile`) and `container` (`compact` 375px, `medium` 700px, `expanded` 1000px). The toolbar has a matching `mode` and `container` global for browsing; a parameter wins over the toolbar. The visual runner opens plain `iframe.html?id=...` URLs, so only a parameter, not a toolbar global, reaches a snapshot. With no `container` the DOM is the same as before; with one, the story sits in one extra wrapper that is a `content` container of that width (a class in `.storybook/preview.css`, not an inline style). That wrapper does not reach portals, so sheet stories rely on the mode. `Primitives/Mode` shows the probe in each combination.

## Considered: an antd `controlHeight` token for 44px controls

A nested antd `ConfigProvider theme={{ token: { controlHeight: 44 } }}` does give 44px form controls from one place (the nested scope emits its own `--ant-control-height:44px`, and the controls inside read it). Not built, for these reasons:

- **Controls only.** It covers antd form controls (Button, Input, Select, DatePicker). Most of #325 is not a `controlHeight` consumer: child tabs (`ScheduleTabsBar.css`, `height: 32px`), the Drawer and Alert close icons, profile menu items (CSS padding) and table cells (`min-height: 30px`). Those stay per-component CSS on `var(--touch-target)`.
- **Odd derived sizes.** Small derives to 33px and large to 55px, so `controlHeightSM` and `controlHeightLG` would be set too (for example 36 and 48).
- **Two sources of 44.** The CSS var stays a literal in `index.css` (CSS cannot read a TS constant); a token would be a second place, so "one place" is not fully reached.
- **A visible change.** It changes every control height in mobile mode, which needs its own screenshots with the pages it affects.
- **Not verified:** portal content (dropdowns, sheets) rendered through the nested provider. Check that before building it.

Result: record it here, build it later as its own change. #325 stays open.

## Alternatives rejected

- **The mode as a prop on every primitive:** every caller threads it through, and the callers are what must not change.
- **Lifting the `contexts` ban for primitives:** it ends the boundary of ADR 0004; one app context today means more tomorrow.
- **Switching the mode by screen width:** it reverses ADR 0001 and swaps a sheet for a dialog mid-edit when a window resizes.
- **A mobile twin of each primitive:** two components to keep equal, and every caller picks one.

## Consequences

- Until the last layer of the stack, the app does not provide the mode, so no primitive changes and nothing is user-visible.
- A primitive that reads the mode must have a story in both modes (`parameters.mode`).
- `src/primitives` has no `useUiMode`; lint keeps it out. The two types are the same by hand; the app maps one to the other in one place.
