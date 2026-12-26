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
// colours, fonts, radius and spacing stay the one theme (one look). Component
// tokens only undo what controlHeight would otherwise change (avatar, spinner).
// `PrimitivesModeProvider` merges it over `theme` in mobile mode.
const TOUCH_TARGET = 44;

export const mobileTheme: ThemeConfig = {
  token: {
    controlHeight: TOUCH_TARGET,
    // A small control is not smaller than the tap target on a phone.
    controlHeightSM: TOUCH_TARGET,
    // Large is the tap target too, so the login form's large inputs stay
    // touch-sized.
    controlHeightLG: TOUCH_TARGET,
  },
  components: {
    // antd sizes an avatar from controlHeight: without this the header's
    // avatar grows to 44px and overflows its bar. Same sizes as the default
    // theme (32 / 40 / 24).
    Avatar: { containerSize: 32, containerSizeLG: 40, containerSizeSM: 24 },
    // The same for a spinner: its dots follow the control heights.
    Spin: { dotSize: 20, dotSizeSM: 14, dotSizeLG: 32 },
  },
};
