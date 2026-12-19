import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { ConfigProvider, theme as antdTheme } from "antd";
import { createCache, extractStyle, StyleProvider } from "@ant-design/cssinjs";
import { theme, THEME_ROOT_CLASS } from "./theme";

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
});
