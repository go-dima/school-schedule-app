import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { ConfigProvider, theme as antdTheme } from "antd";
import { createCache, extractStyle, StyleProvider } from "@ant-design/cssinjs";
import { mobileTheme, theme, THEME_ROOT_CLASS } from "./theme";

describe("theme", () => {
  it("uses the root class as the fixed cssVar key", () => {
    expect(theme.cssVar).toEqual({ key: THEME_ROOT_CLASS });
  });

  it("uses the softer antd v4 blue as the primary colour", () => {
    // Static message.* and Modal.confirm get it via ConfigProvider.config in
    // src/main.tsx. See docs/adr/0003-antd-theme-is-the-color-source.md.
    expect(antdTheme.getDesignToken(theme).colorPrimary).toBe("#1890ff");
  });

  it("emits the antd variables on a plain .app-theme rule", () => {
    // var(--ant-*) in app CSS relies on this selector; an antd upgrade that
    // changes it would silently remove every themed colour.
    const cache = createCache();
    renderToString(
      createElement(
        StyleProvider,
        { cache },
        createElement(ConfigProvider, { theme }, createElement("div"))
      )
    );
    expect(extractStyle(cache)).toMatch(
      new RegExp(`\\.${THEME_ROOT_CLASS}\\s*\\{[^}]*--ant-color-primary:`)
    );
  });

  it("keeps desktop controls at antd's default heights", () => {
    const token = antdTheme.getDesignToken(theme);
    expect(token.controlHeight).toBe(32);
    expect(token.controlHeightSM).toBe(24);
    expect(token.controlHeightLG).toBe(40);
  });

  it("makes every control at least 44px (--touch-target) in mobile mode", () => {
    // The theme-level tap target of ADR 0007 / #325: one token instead of a
    // height override per component.
    const token = antdTheme.getDesignToken({
      ...theme,
      token: { ...theme.token, ...mobileTheme.token },
    });
    expect(token.controlHeight).toBe(44);
    expect(token.controlHeightSM).toBeGreaterThanOrEqual(44);
    expect(token.controlHeightLG).toBeGreaterThanOrEqual(44);
  });

  it("changes nothing but control heights in mobile mode (one look)", () => {
    expect(Object.keys(mobileTheme.token ?? {}).sort()).toEqual([
      "controlHeight",
      "controlHeightLG",
      "controlHeightSM",
    ]);
    // The only component tokens undo a side effect of controlHeight.
    expect(Object.keys(mobileTheme.components ?? {}).sort()).toEqual([
      "Avatar",
      "Spin",
    ]);
  });
});
