// @vitest-environment jsdom
import type React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ConfigProvider } from "antd";
import { stubMatchMedia } from "../testUtils/antdDom";
import { AppDrawer } from "./AppDrawer";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";

const withMode = (mode: "desktop" | "mobile", ui: React.ReactElement) => (
  <ConfigProvider theme={{ token: { motion: false } }}>
    <PrimitivesModeProvider mode={mode}>{ui}</PrimitivesModeProvider>
  </ConfigProvider>
);

describe("AppDrawer", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("is a 400px left drawer with a 16px body with no provider", () => {
    render(<AppDrawer open title="כותרת" />);
    expect(document.querySelector(".ant-drawer-left")).not.toBeNull();
    expect(document.querySelector(".bottom-sheet")).toBeNull();
    const wrapper = document.querySelector<HTMLElement>(
      ".ant-drawer-content-wrapper"
    )!;
    expect(wrapper.style.width).toBe("400px");
    expect(
      document.querySelector<HTMLElement>(".ant-drawer-body")!.style.padding
    ).toBe("16px");
  });

  it("is a bottom sheet in mobile mode", () => {
    render(withMode("mobile", <AppDrawer open title="כותרת" />));
    expect(document.querySelector(".ant-drawer-bottom")).not.toBeNull();
    expect(document.querySelector(".ant-drawer-left")).toBeNull();
    expect(document.querySelector(".bottom-sheet.app-sheet")).not.toBeNull();
  });

  it("leaves the sheet's body padding to CSS", () => {
    render(withMode("mobile", <AppDrawer open title="כותרת" />));
    expect(
      document.querySelector<HTMLElement>(".ant-drawer-body")!.style.padding
    ).toBe("");
  });

  it("keeps a caller's styles.body in the sheet", () => {
    render(
      withMode(
        "mobile",
        <AppDrawer open title="כותרת" styles={{ body: { padding: 4 } }} />
      )
    );
    expect(
      document.querySelector<HTMLElement>(".ant-drawer-body")!.style.padding
    ).toBe("4px");
  });

  it("shows title, extra and children in the sheet", () => {
    render(
      withMode(
        "mobile",
        <AppDrawer open title="כותרת" extra={<b>נוסף</b>}>
          תוכן
        </AppDrawer>
      )
    );
    expect(screen.getByText("כותרת")).toBeTruthy();
    expect(screen.getByText("נוסף")).toBeTruthy();
    expect(screen.getByText("תוכן")).toBeTruthy();
  });

  it("keeps the caller's className on the sheet", () => {
    render(
      withMode("mobile", <AppDrawer open title="כותרת" className="mine rtl" />)
    );
    expect(
      document.querySelector(".ant-drawer-content.mine.rtl")
    ).not.toBeNull();
    expect(
      document.querySelector(".ant-drawer-content.bottom-sheet")
    ).not.toBeNull();
  });

  it("calls onClose from the close icon", () => {
    const onClose = vi.fn();
    render(
      withMode("mobile", <AppDrawer open title="כותרת" onClose={onClose} />)
    );
    fireEvent.click(document.querySelector(".ant-drawer-close")!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders nothing while closed", () => {
    render(withMode("mobile", <AppDrawer open={false} title="כותרת" />));
    expect(document.querySelector(".ant-drawer-content")).toBeNull();
  });
});
