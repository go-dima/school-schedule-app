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

## The tap target is a theme token (#325)

In mobile mode every antd control is 44px from one place, not a height override per component.

- **How.** `src/primitives/theme.ts` exports `mobileTheme`: `controlHeight`, `controlHeightSM` and `controlHeightLG`, all 44. `PrimitivesModeProvider` wraps its children in a nested antd `ConfigProvider theme={mode === "mobile" ? mobileTheme : undefined}`. It is always mounted, so changing the mode does not remount the tree, and it renders no element. In desktop mode it has no theme, so antd renders as before (`src/primitives/theme.test.ts`, `PrimitivesModeProvider.test.tsx` pin both). The Storybook decorator already wraps every story in `PrimitivesModeProvider`, so the Mode toolbar and `parameters.mode` get it with no other change; `Primitives/Mode` has `ControlsDesktop` and `ControlsMobile` stories.
- **What is verified.** The nested provider gives its descendants a scope with its own `--ant-control-height:44px` (antd names it `css-var-<id>` and emits the whole variable set there, so the values that do not change stay equal to the `.app-theme` ones). Portals (dropdowns, sheets) read the provider from the React context, so they get it too.
- **Small and large.** antd derives small as 0.75x and large as 1.25x, which would give 33px and 55px. Both are set to 44, so nothing on a phone is under the tap target whatever its `size`, and the login form's large inputs stay touch-sized. Only control heights change, never colour, font, radius or spacing (one look; `theme.test.ts`).
- **Side effects, pinned.** antd also sizes some things that are not controls from the control heights. `mobileTheme.components` pins them to their desktop sizes, each with a test (`PrimitivesModeProvider.test.tsx`): an `Avatar` (the header's profile avatar would be 44px and overflow its bar; 32 / 40 / 24) and a `Spin` (its dots follow `controlHeight` and `controlHeightLG`; 20 / 14 / 32). Found in the mobile shots. Not pinned, because antd has no token for it and the effect is small: the `Empty` illustration is about 10% larger (`controlHeightLG`), and the pagination item and a menu item are 44px, which is the point. Any other component that derives its size from a control height needs the same check.
- **What it does not reach.** Rows and buttons that are not antd controls stay on `var(--touch-target)` in CSS: child tabs, the schedule agenda rows, the card menu button, profile menu items, table cells. Static `message.*` and `Modal.confirm` render outside the tree (ADR 0003) and keep 32px.
- **Two sources of 44.** The CSS var stays a literal in `src/index.css` (CSS cannot read a TS constant); the theme holds the second one. They are kept equal by hand.

## Alternatives rejected

- **The mode as a prop on every primitive:** every caller threads it through, and the callers are what must not change.
- **Lifting the `contexts` ban for primitives:** it ends the boundary of ADR 0004; one app context today means more tomorrow.
- **Switching the mode by screen width:** it reverses ADR 0001 and swaps a sheet for a dialog mid-edit when a window resizes.
- **A mobile twin of each primitive:** two components to keep equal, and every caller picks one.

## Consequences

- Until the last layer of the stack, the app does not provide the mode, so no primitive changes and nothing is user-visible (Storybook mobile stories show the 44px controls).
- In mobile mode every antd control is taller (44px); a component that sized itself around the 32px control (a fixed-height row, a one-line bar) is checked in a mobile story at 320px and 375px.
- A primitive that reads the mode must have a story in both modes (`parameters.mode`).
- `src/primitives` has no `useUiMode`; lint keeps it out. The two types are the same by hand; the app maps one to the other in one place.
- **Layer 3: the sheet (#380).**
  - `AppModal` and `AppDrawer` render a `BottomSheet` in mobile mode; desktop output is unchanged. On the sheet `AppModal` maps the props it knows by name and drops the rest, silently: `width`, `centered`, `style`, `styles`, `bodyStyle`, `maskStyle`, `modalRender`, `focusTriggerAfterClose`, `wrapClassName`, `mousePosition`, `transitionName`, `maskTransitionName`, `id`, `data-*`, `visible`, `destroyOnClose` (the list is in the `AppModal` doc comment). There is no dev warning, because callers pass `width` for the dialog on purpose. `BottomSheet` is at most 640px wide and centred, so the cap follows the viewport, not a Storybook `container`.
  - A sheet body has no container wrapper: nothing that opens in a sheet today queries a container, and a layer that adds such content gives its own root a container (ADR 0005).
  - Confirms stay dialogs because they are static `Modal.confirm` calls, outside the React tree, which never see the mode. The one `AppModal` that is a short warning (the duplicate-child dialog in `ChildForm`) passes `sheet={false}`.
  - Closing with the back gesture (`CloseWatcher`) and lifting above the on-screen keyboard (`visualViewport`) are progressive enhancement: a browser without them keeps the close button and the backdrop. A watcher is browser-global, so the sheet checks the DOM (`overlayLayers.ts`) and ignores the request while a dialog, a confirm, another sheet or a dropdown is open over it; Esc stays antd's own handler, and `keyboard={false}` blocks both. Neither can be tested in Chromium, so they are on the device checklist.
  - The pickers (`TextSearch` in pick mode, so the staff and student pickers) follow the mode too; the interim `picker` prop, `TextSearchPresentation` and `caps.studentPicker` are gone. Until the last layer mounts the provider, phones get the dropdown pickers again.
