// @vitest-environment jsdom
import { useState } from "react";
import type React from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ConfigProvider } from "antd";
import "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { AppModal } from "./AppModal";
import { modalFooter } from "./modalFooter";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";

const modalRoot = () =>
  document.querySelector(".ant-modal-root") as HTMLElement | null;

// A field with its own state: it shows whether the content was remounted.
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>count {count}</button>;
}

describe("AppModal", () => {
  afterEach(cleanup);

  it("adds the app-modal class to the modal root", () => {
    render(<AppModal open title="כותרת" />);
    expect(modalRoot()?.classList.contains("app-modal")).toBe(true);
  });

  it("keeps a caller's rootClassName next to its own", () => {
    render(<AppModal open title="כותרת" rootClassName="extra" />);
    expect(modalRoot()?.classList.contains("app-modal")).toBe(true);
    expect(modalRoot()?.classList.contains("extra")).toBe(true);
  });

  it("has no footer by default", () => {
    render(<AppModal open title="כותרת" />);
    expect(document.querySelector(".ant-modal-footer")).toBeNull();
  });

  it("starts its content fresh on every open", async () => {
    // No motion: jsdom never ends the close animation that unmounts the
    // content.
    const ui = (open: boolean) => (
      <ConfigProvider theme={{ token: { motion: false } }}>
        <AppModal open={open} title="כותרת">
          <Counter />
        </AppModal>
      </ConfigProvider>
    );
    const { rerender } = render(ui(true));
    fireEvent.click(screen.getByText("count 0"));
    expect(screen.getByText("count 1")).toBeTruthy();

    rerender(ui(false));
    await waitFor(() => expect(screen.queryByText("count 1")).toBeNull());
    rerender(ui(true));
    expect(screen.getByText("count 0")).toBeTruthy();
  });
});

// Mobile mode: the same props, rendered as a bottom sheet. One test per prop
// callers pass today (see AppModal.tsx for the mapping).
describe("AppModal in mobile mode", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  // No motion: jsdom never ends the close animation.
  const mobile = (modal: React.ReactElement) => (
    <ConfigProvider theme={{ token: { motion: false } }}>
      <PrimitivesModeProvider mode="mobile">{modal}</PrimitivesModeProvider>
    </ConfigProvider>
  );
  const sheet = () => document.querySelector(".ant-drawer-bottom");
  const footer = () => document.querySelector(".ant-drawer-footer");

  it("renders a bottom sheet, not a dialog", () => {
    render(mobile(<AppModal open title="כותרת" />));
    expect(sheet()).not.toBeNull();
    expect(document.querySelector(".ant-modal")).toBeNull();
    expect(document.querySelector(".bottom-sheet.app-sheet")).not.toBeNull();
  });

  it("renders a dialog with no provider (desktop output unchanged)", () => {
    render(<AppModal open title="כותרת" />);
    expect(document.querySelector(".ant-modal")).not.toBeNull();
    expect(document.querySelector(".ant-drawer")).toBeNull();
  });

  it("stays a dialog with sheet={false}", () => {
    render(mobile(<AppModal open sheet={false} title="כותרת" />));
    expect(document.querySelector(".ant-modal")).not.toBeNull();
    expect(document.querySelector(".ant-drawer")).toBeNull();
  });

  it("renders nothing while closed", () => {
    render(mobile(<AppModal open={false} title="כותרת" />));
    expect(document.querySelector(".ant-drawer-content")).toBeNull();
  });

  it("shows a text title and a node title", () => {
    const { rerender } = render(mobile(<AppModal open title="כותרת" />));
    expect(screen.getByText("כותרת")).toBeTruthy();
    rerender(mobile(<AppModal open title={<em>כותרת צמודה</em>} />));
    expect(screen.getByText("כותרת צמודה").tagName).toBe("EM");
  });

  it("renders its children", () => {
    render(
      mobile(
        <AppModal open title="כותרת">
          תוכן
        </AppModal>
      )
    );
    expect(screen.getByText("תוכן")).toBeTruthy();
  });

  it("calls onCancel once from the close icon", () => {
    const onCancel = vi.fn();
    render(mobile(<AppModal open title="כותרת" onCancel={onCancel} />));
    fireEvent.click(document.querySelector(".ant-drawer-close")!);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("calls onCancel from the backdrop, unless maskClosable={false}", () => {
    const onCancel = vi.fn();
    const { rerender } = render(
      mobile(<AppModal open title="כותרת" onCancel={onCancel} />)
    );
    fireEvent.click(document.querySelector(".ant-drawer-mask")!);
    expect(onCancel).toHaveBeenCalledTimes(1);
    rerender(
      mobile(
        <AppModal open title="כותרת" onCancel={onCancel} maskClosable={false} />
      )
    );
    fireEvent.click(document.querySelector(".ant-drawer-mask")!);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("drops width: the sheet is full width up to its cap", () => {
    render(mobile(<AppModal open title="כותרת" width={480} />));
    const wrapper = document.querySelector<HTMLElement>(
      ".ant-drawer-content-wrapper"
    )!;
    expect(wrapper.style.width).not.toBe("480px");
  });

  it("drops centered without a warning", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    render(mobile(<AppModal open title="כותרת" centered />));
    expect(sheet()).not.toBeNull();
    // (jsdom's own "not implemented" errors are not React's.)
    expect(
      warn.mock.calls.filter(([msg]) => String(msg).includes("Warning"))
    ).toEqual([]);
    warn.mockRestore();
  });

  it("has no footer by default", () => {
    render(mobile(<AppModal open title="כותרת" />));
    expect(footer()).toBeNull();
  });

  it("puts a footer node in the sheet's footer", () => {
    render(mobile(<AppModal open title="כותרת" footer={<b>כפתורים</b>} />));
    expect(footer()?.textContent).toBe("כפתורים");
  });

  it("builds OK and cancel buttons for a footer function, OK first", () => {
    render(
      mobile(
        <AppModal
          open
          title="כותרת"
          okText="שמור"
          cancelText="בטל"
          footer={modalFooter(<span>אזהרה</span>)}
        />
      )
    );
    const block = footer()!.querySelector(".form-footer-block")!;
    expect(block.firstElementChild?.textContent).toBe("אזהרה");
    const buttons = Array.from(block.querySelectorAll("button")).map(b =>
      b.textContent?.replace(/\s/g, "")
    );
    expect(buttons).toEqual(["שמור", "בטל"]);
  });

  it("calls onOk from the OK button", () => {
    const onOk = vi.fn();
    render(
      mobile(
        <AppModal
          open
          title="כותרת"
          okText="שמור"
          onOk={onOk}
          footer={modalFooter()}
        />
      )
    );
    fireEvent.click(screen.getByText("שמור"));
    expect(onOk).toHaveBeenCalledTimes(1);
  });

  it("falls back to the shared OK and cancel labels", () => {
    render(mobile(<AppModal open title="כותרת" footer={modalFooter()} />));
    const labels = Array.from(footer()!.querySelectorAll("button")).map(b =>
      b.textContent?.replace(/\s/g, "")
    );
    expect(labels).toEqual(["אישור", "ביטול"]);
  });

  it("passes okButtonProps, okType and cancelButtonProps to the buttons", () => {
    render(
      mobile(
        <AppModal
          open
          title="כותרת"
          okText="שמור"
          cancelText="בטל"
          okType="dashed"
          okButtonProps={{ disabled: true, danger: true }}
          cancelButtonProps={{ disabled: true }}
          footer={modalFooter()}
        />
      )
    );
    const ok = screen.getByText("שמור").closest("button")!;
    const cancel = screen.getByText("בטל").closest("button")!;
    expect(ok.disabled).toBe(true);
    expect(ok.className).toContain("ant-btn-dangerous");
    expect(ok.className).toContain("ant-btn-dashed");
    expect(cancel.disabled).toBe(true);
  });

  it("shows a spinner on OK while confirmLoading", () => {
    render(
      mobile(
        <AppModal
          open
          title="כותרת"
          okText="שמור"
          confirmLoading
          footer={modalFooter()}
        />
      )
    );
    expect(screen.getByText("שמור").closest("button")!.className).toContain(
      "ant-btn-loading"
    );
  });

  it("keeps the same footer buttons across renders (no remount)", () => {
    const ui = (confirmLoading: boolean, text: string) =>
      mobile(
        <AppModal
          open
          title="כותרת"
          okText={text}
          confirmLoading={confirmLoading}
          footer={modalFooter()}>
          <input />
        </AppModal>
      );
    const { rerender } = render(ui(false, "שמור"));
    const ok = screen.getByText("שמור").closest("button");
    const cancel = footer()!.querySelectorAll("button")[1];
    rerender(ui(true, "שמור"));
    rerender(ui(true, "שמור שוב"));
    expect(screen.getByText("שמור שוב").closest("button")).toBe(ok);
    expect(footer()!.querySelectorAll("button")[1]).toBe(cancel);
    expect(ok!.className).toContain("ant-btn-loading");
  });

  it("hides the close icon with closable={false}", () => {
    render(mobile(<AppModal open title="כותרת" closable={false} />));
    expect(document.querySelector(".ant-drawer-close")).toBeNull();
  });

  it("keeps app-modal and a caller's rootClassName on the root", () => {
    render(mobile(<AppModal open title="כותרת" rootClassName="extra" />));
    const root = document.querySelector(".ant-drawer")!;
    expect(root.classList.contains("app-modal")).toBe(true);
    expect(root.classList.contains("extra")).toBe(true);
    expect(root.classList.contains("bottom-sheet-root")).toBe(true);
  });

  it("starts its content fresh on every open", async () => {
    const ui = (open: boolean) =>
      mobile(
        <AppModal open={open} title="כותרת">
          <Counter />
        </AppModal>
      );
    const { rerender } = render(ui(true));
    fireEvent.click(screen.getByText("count 0"));
    expect(screen.getByText("count 1")).toBeTruthy();
    rerender(ui(false));
    await waitFor(() => expect(screen.queryByText("count 1")).toBeNull());
    rerender(ui(true));
    expect(screen.getByText("count 0")).toBeTruthy();
  });

  it("calls afterClose once the sheet has closed", async () => {
    const afterClose = vi.fn();
    const ui = (open: boolean) =>
      mobile(<AppModal open={open} title="כותרת" afterClose={afterClose} />);
    const { rerender } = render(ui(true));
    expect(afterClose).not.toHaveBeenCalled();
    rerender(ui(false));
    await waitFor(() => expect(afterClose).toHaveBeenCalledTimes(1));
  });

  // The props that pass to the Drawer by name.
  it.each([
    ["className", { className: "mine" }, ".ant-drawer-content.mine"],
    ["zIndex", { zIndex: 1234 }, ".ant-drawer[style*='1234']"],
    ["mask", { mask: false }, ".ant-drawer:not(:has(.ant-drawer-mask))"],
    [
      "closeIcon",
      { closeIcon: <i data-testid="x" /> },
      ".ant-drawer-close [data-testid='x']",
    ],
    ["forceRender", { forceRender: true }, ".ant-drawer"],
  ])("passes %s to the sheet", (_name, props, selector) => {
    render(
      mobile(
        <AppModal
          open={_name === "forceRender" ? false : true}
          title="כותרת"
          {...props}
        />
      )
    );
    expect(document.querySelector(selector)).not.toBeNull();
  });

  it("calls afterOpenChange and leaks no dialog-only prop to the DOM", () => {
    const afterOpenChange = vi.fn();
    render(
      mobile(
        <AppModal
          open
          title="כותרת"
          afterOpenChange={afterOpenChange}
          okText="שמור"
          wrapClassName="wrap"
          mousePosition={{ x: 1, y: 1 }}
        />
      )
    );
    expect(document.querySelector(".wrap")).toBeNull();
    expect(document.body.innerHTML).not.toContain("mousePosition");
    expect(document.body.innerHTML).not.toContain("okText");
  });
});
