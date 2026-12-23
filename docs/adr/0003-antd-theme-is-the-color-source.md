# 0003. The antd theme is the colour source

- Status: proposed
- Date: 2026-12-14
- Issues: #304

## Context

The app showed three primary blues: antd v5's `#1677ff` (every primary button, link and focus ring), antd v4's `#1890ff` and Tailwind's `#2563eb` family, as literals across about 20 CSS and TSX files. The print popup is a bare document with no antd runtime and no app CSS. With antd's `cssVar: true`, the variables are declared on a generated class that antd puts only on its component roots, so a plain `div` or `:root` cannot read them.

## Decision

- The antd `ThemeConfig` in `src/primitives/theme.ts` is the one source of the primary colour. `colorPrimary` is `#1890ff`, the softer antd v4 blue the app was designed with, not antd v5's default `#1677ff`. `src/primitives/theme.test.ts` pins it. Static `message.*` and `Modal.confirm` render outside the tree, so `src/main.tsx` passes them the theme through `ConfigProvider.config({ holderRender })`.
- `cssVar` uses the fixed key `app-theme` (`THEME_ROOT_CLASS`). antd then emits a plain `.app-theme{--ant-*}` rule. `src/main.tsx` and `.storybook/preview.tsx` add the class to `<html>` before rendering, so every element, including antd portals, inherits the variables. `src/primitives/theme.test.ts` renders the theme and checks that rule, so an antd upgrade that changes it fails a test. Verified on antd 5.27.1.
- CSS and TSX use `var(--ant-color-primary*)` and the preset variables (`--ant-blue-1`, ...). Text greys and status colours use their tokens too (`--ant-color-text-secondary`, `--ant-color-text-tertiary`, `--ant-color-warning`, `--ant-color-success`, `--ant-color-error`; #310). Translucent blues use `color-mix()`. One `--brand-gradient` lives in `src/index.css`: the original login background, `#667eea` → `#764ba2`.
- The print popup gets `:root{--ant-color-primary:<value>}` from `src/utils/loadPrintStyles.ts`, computed with `theme.getDesignToken()`. No blue literal in print CSS.
- Meeting colours (`--schedule-meeting-bg/border`) are their own semantic colour, not the brand blue.
- `src/styles/noStrayBlues.test.ts` fails on a blue literal in `src`.
- A component token may replace a `.ant-*` override only when the token's scope equals the override's. Most overrides target one instance (`.schedule-table`, `.sidebar-menu`), and component tokens are global, so they stay as CSS with a `/* kept: <reason> */` comment.

## Alternatives rejected

- **A plain `:root` palette, `colorPrimary` unset:** simplest, but two sources of the blue (theme and CSS) held together only by a test.
- **A static `class="app-theme"` in `index.html`:** the class name would live in two places; Storybook still needs the JS line.
- **`theme.useToken()` in TSX:** a hook per component for one colour; does not help CSS files.
- **Pre-computed hex instead of `color-mix()`:** loses the link to the token.
- **Component tokens (`Table`, `Button`, `Menu`, `Card`, `Layout`):** global, so they would change hover and padding on unrelated instances.
- **A nested `ConfigProvider` per instance:** moves the overrides from CSS into JSX at every instance.

## Consequences

- `color-mix()` needs Chrome/Edge 111, Safari 16.2, Firefox 113. On older browsers the translucent blues (glows, selected fills) disappear; text colours stay.
- If the class is missing from `<html>` (a new entry point), every `var(--ant-*)` resolves to nothing and the blue disappears silently.
- Static `message.*` and `Modal.confirm` render outside the `ConfigProvider`. They use antd's defaults, which is harmless while `colorPrimary` is the default. Before anyone sets `colorPrimary`, move them to `App.useApp()` and check the print popup.
- Global `borderRadius: 8` is a separate follow-up.
