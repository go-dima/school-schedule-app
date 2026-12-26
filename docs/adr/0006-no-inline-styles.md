# 0006. No inline styles in app code

- Status: proposed
- Date: 2026-12-20
- Issues: #310

## Context

115 `style=` attributes in `src` (stories excluded), plus 3 `style` keys in props objects, set margins, widths, font sizes and greys inline. An inline style beats every CSS rule, so it hid dead rules (a ClassSelectionDrawer title margin, a ScheduleTable empty-cell margin), gave alerts two different bottom gaps (16px and 24px), and kept raw greys (`#666`, `#999`) outside the antd theme (ADR 0003).

## Decision

- **No `style=` in app code.** ESLint `no-restricted-syntax` is an `error` for any `style` JSX attribute in `src`, and for a `style` key in an object (props handed to antd, such as `onRow` or menu items). Stories are already outside the lint (`*.stories.tsx` in `ignorePatterns`) and may use inline styles for their demo frames.
- **Where a style goes instead:**
  - A primitive default when the look is app-wide: `AppAlert` ends every alert with the theme's `margin` token (16px); `FiltersBar` gives every `TextSearch` in a bar a 200px floor (`filter-control--120/220/250` set other floors); `ActionBar` footers own their warning text size, and `AppForm` owns its footer item's spacing (#365).
  - An antd prop: `Flex vertical gap=...` for a full-width vertical stack, `Typography type="secondary"`.
  - A class: shared helpers in `src/index.css` (`.text-small`, `.text-secondary`, `.text-tertiary`, `.full-width`, `.title-flush`; a flush form item is `FormItem flush`, #365), otherwise the component's or page's own CSS file. Colours are antd tokens (`var(--ant-color-text-secondary)`, ...).
  - A runtime choice between fixed looks is a modifier class: `class-card--stacked`, `sidebar-trigger-bar--collapsed`, `role-tag--pending`, `parent-icon--assigned`.
- **Components take `className`, not `style`.** `TextSearch` (and the pickers built on it), `GroupTrackSelect` and `CreateClassButton` add the caller's class to their own.
- **A class overriding an antd rule uses two classes** (`.app-alert.ant-alert`, `.ant-btn.create-class-button`), because antd's own rules sit at one class. Where a shared rule already overrides at two (`.app-form .ant-form-item`), the override uses three (`.ant-form .ant-form-item.form-item--flush`, #365).

## The one exception

If a value is truly continuous (a width dragged by the user, a computed position, the on-screen keyboard's height), set one CSS custom property from code and read `var(--x)` in the CSS file. Every other property stays in CSS. The first user is `BottomSheet` (#380): it passes `rootStyle={{ "--sheet-keyboard-inset": "300px" }}` while the keyboard covers the bottom, and `BottomSheet.css` lifts the sheet by it. The lint rules match only a `style` JSX attribute or a `style` key, so `rootStyle` and a `"--x"` key pass without an `eslint-disable` (an unused disable fails lint); say why in a plain comment. A custom property set through a real `style=` attribute still needs the `eslint-disable-next-line no-restricted-syntax` comment with its reason.

## Consequences

- A static style in a new PR fails `npm run lint`.
- Alerts that had a 24px gap now have 16px; `#666` text is now the secondary token (65% black) and `#999` the tertiary one (45% black).
- A new antd component with a one-off look needs a class, not a quick inline tweak.
