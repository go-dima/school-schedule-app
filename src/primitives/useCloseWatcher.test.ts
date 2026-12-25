// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCloseWatcher } from "./useCloseWatcher";

// The platform API, faked: each watcher records whether it was destroyed.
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
  fire() {
    this.onclose?.();
  }
}

const live = () => FakeCloseWatcher.all.filter(w => !w.destroyed);

describe("useCloseWatcher", () => {
  beforeEach(() => {
    FakeCloseWatcher.all = [];
    vi.stubGlobal("CloseWatcher", FakeCloseWatcher);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does nothing without the API", () => {
    vi.unstubAllGlobals();
    expect(() =>
      renderHook(() => useCloseWatcher(true, vi.fn()))
    ).not.toThrow();
  });

  it("makes no watcher without an onClose", () => {
    renderHook(() => useCloseWatcher(true, undefined));
    expect(live()).toHaveLength(0);
  });

  it("creates a watcher only while open", () => {
    const { rerender } = renderHook(
      ({ open }) => useCloseWatcher(open, vi.fn()),
      { initialProps: { open: false } }
    );
    expect(live()).toHaveLength(0);
    rerender({ open: true });
    expect(live()).toHaveLength(1);
  });

  it("calls onClose when the watcher fires", () => {
    const onClose = vi.fn();
    renderHook(() => useCloseWatcher(true, onClose));
    act(() => live()[0].fire());
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("destroys the watcher when the sheet closes and on unmount", () => {
    const { rerender, unmount } = renderHook(
      ({ open }) => useCloseWatcher(open, vi.fn()),
      { initialProps: { open: true } }
    );
    rerender({ open: false });
    expect(live()).toHaveLength(0);
    rerender({ open: true });
    expect(live()).toHaveLength(1);
    unmount();
    expect(live()).toHaveLength(0);
  });

  it("makes a new watcher when onClose left the sheet open", () => {
    renderHook(() => useCloseWatcher(true, vi.fn()));
    const first = live()[0];
    act(() => first.fire());
    expect(first.destroyed).toBe(true);
    expect(live()).toHaveLength(1);
  });

  it("calls the latest onClose without re-creating the watcher", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ cb }) => useCloseWatcher(true, cb), {
      initialProps: { cb: first },
    });
    rerender({ cb: second });
    expect(FakeCloseWatcher.all).toHaveLength(1);
    act(() => live()[0].fire());
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });
});
