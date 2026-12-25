// @vitest-environment jsdom
import type React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ConfigProvider } from "antd";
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
    cleanup();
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

    it("closes on the platform's close gesture and leaves Esc to it", () => {
      FakeCloseWatcher.all = [];
      vi.stubGlobal("CloseWatcher", FakeCloseWatcher);
      const onClose = vi.fn();
      render(
        ui(
          <BottomSheet open onClose={onClose}>
            x
          </BottomSheet>
        )
      );
      act(() => FakeCloseWatcher.all[0].onclose?.());
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("keeps antd's own Esc when there is no CloseWatcher", () => {
      const onClose = vi.fn();
      render(
        ui(
          <BottomSheet open onClose={onClose}>
            x
          </BottomSheet>
        )
      );
      fireEvent.keyDown(
        document.querySelector(".ant-drawer-content-wrapper")!,
        {
          key: "Escape",
          keyCode: 27,
        }
      );
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("lets the watcher own Esc, so onClose is not called twice", () => {
      FakeCloseWatcher.all = [];
      vi.stubGlobal("CloseWatcher", FakeCloseWatcher);
      const onClose = vi.fn();
      render(
        ui(
          <BottomSheet open onClose={onClose}>
            x
          </BottomSheet>
        )
      );
      fireEvent.keyDown(
        document.querySelector(".ant-drawer-content-wrapper")!,
        {
          key: "Escape",
          keyCode: 27,
        }
      );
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
