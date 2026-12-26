import type { ThemeConfig } from "antd";

// The cssVar key, and the class the entry points add to <html>. With a fixed
// key antd emits a plain `.app-theme{--ant-*}` rule; with that class on <html>
// every element (antd portals included) inherits the variables, so any CSS
// file can use var(--ant-color-primary). Without it the variables exist only
// inside antd component roots. See docs/adr/0003-antd-theme-is-the-color-source.md.
export const THEME_ROOT_CLASS = "app-theme";

// The one antd theme, shared by the app (src/main.tsx) and Storybook
// (.storybook/preview.tsx). colorPrimary is the softer antd v4 blue the app
// was designed with, not antd v5's default #1677ff.
export const theme: ThemeConfig = {
  cssVar: { key: THEME_ROOT_CLASS },
  token: {
    colorPrimary: "#1890ff",
    fontFamily:
      'Assistant, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
};

// Mobile mode (ADR 0007, #325): every antd control is at least the 44px tap
// target (`--touch-target` in src/index.css; CSS cannot read this constant, so
// the two literals are kept equal by hand). Only control heights change: the
// colours, fonts, radius and spacing stay the one theme (one look).
// `PrimitivesModeProvider` merges it over `theme` in mobile mode.
const TOUCH_TARGET = 44;

export const mobileTheme: ThemeConfig = {
  token: {
    controlHeight: TOUCH_TARGET,
    // A small control is not smaller than the tap target on a phone.
    controlHeightSM: TOUCH_TARGET,
    controlHeightLG: TOUCH_TARGET + 4,
  },
};
