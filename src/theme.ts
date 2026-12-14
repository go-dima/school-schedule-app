import type { ThemeConfig } from "antd";

// The cssVar key, and the class the entry points add to <html>. With a fixed
// key antd emits a plain `.app-theme{--ant-*}` rule; with that class on <html>
// every element (antd portals included) inherits the variables, so any CSS
// file can use var(--ant-color-primary). Without it the variables exist only
// inside antd component roots. See docs/adr/0003-antd-theme-is-the-color-source.md.
export const THEME_ROOT_CLASS = "app-theme";

// The one antd theme, shared by the app (src/main.tsx) and Storybook
// (.storybook/preview.tsx). colorPrimary stays unset: antd's default #1677ff.
export const theme: ThemeConfig = {
  cssVar: { key: THEME_ROOT_CLASS },
  token: {
    fontFamily:
      'Assistant, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
};
