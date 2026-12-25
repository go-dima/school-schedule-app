// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useKeyboardInset } from "./useKeyboardInset";

// A visualViewport is an EventTarget with size, offset and scale.
class FakeViewport extends EventTarget {
  height = 800;
  offsetTop = 0;
  scale = 1;
}

const install = (vv: FakeViewport | undefined) => {
  Object.defineProperty(window, "visualViewport", {
    value: vv,
    configurable: true,
  });
  Object.defineProperty(window, "innerHeight", {
    value: 800,
    configurable: true,
  });
};

describe("useKeyboardInset", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    install(undefined);
  });

  it("is 0 without visualViewport", () => {
    install(undefined);
    const { result } = renderHook(() => useKeyboardInset(true));
    expect(result.current).toBe(0);
  });

  it("is the height the keyboard covers", () => {
    const vv = new FakeViewport();
    install(vv);
    const { result } = renderHook(() => useKeyboardInset(true));
    expect(result.current).toBe(0);
    act(() => {
      vv.height = 500;
      vv.dispatchEvent(new Event("resize"));
    });
    expect(result.current).toBe(300);
  });

  it("subtracts the visual viewport's scroll offset", () => {
    const vv = new FakeViewport();
    install(vv);
    const { result } = renderHook(() => useKeyboardInset(true));
    act(() => {
      vv.height = 500;
      vv.offsetTop = 100;
      vv.dispatchEvent(new Event("scroll"));
    });
    expect(result.current).toBe(200);
  });

  it("is 0 while pinch-zoomed, whatever the height", () => {
    const vv = new FakeViewport();
    install(vv);
    const { result } = renderHook(() => useKeyboardInset(true));
    act(() => {
      vv.height = 400;
      vv.scale = 2;
      vv.dispatchEvent(new Event("resize"));
    });
    expect(result.current).toBe(0);
  });

  it("listens only while open and removes its listeners on unmount", () => {
    const vv = new FakeViewport();
    const add = vi.spyOn(vv, "addEventListener");
    const remove = vi.spyOn(vv, "removeEventListener");
    install(vv);
    const { rerender, unmount } = renderHook(
      ({ open }) => useKeyboardInset(open),
      { initialProps: { open: false } }
    );
    expect(add).not.toHaveBeenCalled();
    rerender({ open: true });
    expect(add).toHaveBeenCalledTimes(2);
    unmount();
    expect(remove).toHaveBeenCalledTimes(2);
  });
});
