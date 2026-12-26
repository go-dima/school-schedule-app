// @vitest-environment jsdom
import type React from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { ConfigProvider, Modal, Select } from "antd";
import { stubMatchMedia } from "../testUtils/antdDom";
import { BottomSheet } from "./BottomSheet";

class FakeViewport extends EventTarget {
  height = 800;
  offsetTop = 0;
  scale = 1;
}

describe("BottomSheet", () => {
  beforeAll(stubMatchMedia);
  afterEach(() => {
    Modal.destroyAll();
    cleanup();
    // A static confirm's portal outlives cleanup() in jsdom (its close
    // animation never ends).
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  const ui = (el: React.ReactElement) => (
    <ConfigProvider theme={{ token: { motion: false } }}>{el}</ConfigProvider>
  );

  it("adds its classes next to the caller's", () => {
    render(
      ui(
        <BottomSheet open className="mine" rootClassName="root-mine">
          x
        </BottomSheet>
      )
    );
    expect(
      document.querySelector(".ant-drawer-content.bottom-sheet.mine")
    ).not.toBeNull();
    const root = document.querySelector(".ant-drawer")!;
    expect(root.classList.contains("bottom-sheet-root")).toBe(true);
    expect(root.classList.contains("root-mine")).toBe(true);
  });

  it("does not push a sheet below it when another opens over it", () => {
    render(
      ui(
        <BottomSheet open title="תחתון">
          <BottomSheet open title="עליון">
            x
          </BottomSheet>
        </BottomSheet>
      )
    );
    const lower = document.querySelector<HTMLElement>(
      ".ant-drawer-content-wrapper"
    )!;
    expect(lower.style.transform).not.toContain("translateY(-");
  });

  describe("back gesture", () => {
    class FakeCloseWatcher {
      static all: FakeCloseWatcher[] = [];
      onclose: (() => void) | null = null;
      destroyed = false;
      constructor() {
        FakeCloseWatcher.all.push(this);
      }
      destroy() {
        this.destroyed = true;
      }
    }
    const fire = () =>
      act(() =>
        [...FakeCloseWatcher.all]
          .reverse()
          .find(w => !w.destroyed)
          ?.onclose?.()
      );
    const esc = () =>
      fireEvent.keyDown(
        document.querySelector(".ant-drawer-content-wrapper")!,
        {
          key: "Escape",
          keyCode: 27,
        }
      );
    beforeEach(() => {
      FakeCloseWatcher.all = [];
      vi.stubGlobal("CloseWatcher", FakeCloseWatcher);
    });

    it("closes on the platform's close gesture", () => {
      const onClose = vi.fn();
      render(
        ui(
          <BottomSheet open onClose={onClose}>
            x
          </BottomSheet>
        )
      );
      fire();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("keeps antd's own Esc on, watcher or not", () => {
      const onClose = vi.fn();
      render(
        ui(
          <BottomSheet open onClose={onClose}>
            x
          </BottomSheet>
        )
      );
      esc();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("makes no watcher, and ignores Esc, with keyboard={false}", () => {
      const onClose = vi.fn();
      render(
        ui(
          <BottomSheet open keyboard={false} onClose={onClose}>
            x
          </BottomSheet>
        )
      );
      expect(FakeCloseWatcher.all).toHaveLength(0);
      esc();
      expect(onClose).not.toHaveBeenCalled();
    });

    it("makes no watcher without onClose", () => {
      render(ui(<BottomSheet open>x</BottomSheet>));
      expect(FakeCloseWatcher.all).toHaveLength(0);
    });

    // The dialog opens after the sheet, as in the app: its portal comes later.
    const sheetThenDialog = (onClose: () => void, dialog: boolean) =>
      ui(
        <>
          <BottomSheet open onClose={onClose}>
            x
          </BottomSheet>
          <Modal open={dialog} destroyOnHidden title="דיאלוג">
            y
          </Modal>
        </>
      );

    it("stays open under a dialog opened over it", () => {
      const onClose = vi.fn();
      const { rerender } = render(sheetThenDialog(onClose, false));
      rerender(sheetThenDialog(onClose, true));
      fire();
      expect(onClose).not.toHaveBeenCalled();
    });

    it("stays open under a static confirm opened over it", async () => {
      const onClose = vi.fn();
      render(
        ui(
          <BottomSheet open onClose={onClose}>
            x
          </BottomSheet>
        )
      );
      act(() => {
        Modal.confirm({ title: "בטוח?" });
      });
      await screen.findByText("בטוח?");
      fire();
      expect(onClose).not.toHaveBeenCalled();
      Modal.destroyAll();
    });

    it("closes again once the dialog over it is gone", async () => {
      const onClose = vi.fn();
      const { rerender } = render(sheetThenDialog(onClose, false));
      rerender(sheetThenDialog(onClose, true));
      fire();
      expect(onClose).not.toHaveBeenCalled();
      rerender(sheetThenDialog(onClose, false));
      await waitFor(() =>
        expect(document.querySelector(".ant-modal-wrap")).toBeNull()
      );
      fire();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("closes the top sheet only when one sheet is over another", () => {
      // (The lower sheet's own watcher, if it fired, would find a sheet
      // above it and do nothing.)
      const lower = vi.fn();
      const upper = vi.fn();
      render(
        ui(
          <>
            <BottomSheet open onClose={lower}>
              a
            </BottomSheet>
            <BottomSheet open onClose={upper}>
              b
            </BottomSheet>
          </>
        )
      );
      // The browser fires the last-created watcher: the upper sheet's.
      fire();
      expect(upper).toHaveBeenCalledTimes(1);
      expect(lower).not.toHaveBeenCalled();
    });

    it("stays open while a select dropdown inside it is open", () => {
      const onClose = vi.fn();
      render(
        ui(
          <BottomSheet open onClose={onClose}>
            <Select
              data-testid="sel"
              options={[{ value: "a", label: "A" }]}
              open
            />
          </BottomSheet>
        )
      );
      expect(document.querySelector(".ant-select-dropdown")).not.toBeNull();
      fire();
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe("keyboard inset", () => {
    it("sets --sheet-keyboard-inset on the root while a keyboard covers the bottom", () => {
      const vv = new FakeViewport();
      Object.defineProperty(window, "visualViewport", {
        value: vv,
        configurable: true,
      });
      Object.defineProperty(window, "innerHeight", {
        value: 800,
        configurable: true,
      });
      vv.height = 500;
      render(ui(<BottomSheet open>x</BottomSheet>));
      const root = document.querySelector<HTMLElement>(".ant-drawer")!;
      expect(root.style.getPropertyValue("--sheet-keyboard-inset")).toBe(
        "300px"
      );
      Object.defineProperty(window, "visualViewport", {
        value: undefined,
        configurable: true,
      });
    });

    it("sets nothing without a keyboard", () => {
      render(ui(<BottomSheet open>x</BottomSheet>));
      const root = document.querySelector<HTMLElement>(".ant-drawer")!;
      expect(root.style.getPropertyValue("--sheet-keyboard-inset")).toBe("");
    });
  });
});
