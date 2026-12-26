// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePrimitivesMode } from "@/primitives";
import { UiModeContext } from "./UiModeContextObject";
import { UiModeProvider, useUiMode } from "./UiModeContext";
import { UiModePrimitives } from "./UiModePrimitives";
import type { UiMode } from "@/services/uiMode";

function Probe() {
  return <span data-testid="mode">{usePrimitivesMode()}</span>;
}

const rawContext = (mode: UiMode) => ({
  mode,
  detected: mode,
  override: null,
  setOverride: () => {},
});

function stubTouchOnly(touchOnly: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: touchOnly && query.includes("pointer: coarse"),
  }));
}

describe("UiModePrimitives", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it.each<UiMode>(["mobile", "desktop"])(
    "gives the primitives the UI Mode (%s)",
    mode => {
      render(
        <UiModeContext.Provider value={rawContext(mode)}>
          <UiModePrimitives>
            <Probe />
          </UiModePrimitives>
        </UiModeContext.Provider>
      );
      expect(screen.getByTestId("mode").textContent).toBe(mode);
    }
  );

  it("follows the real provider: a phone is mobile, the profile switch flips it", () => {
    stubTouchOnly(true);
    let setOverride: ReturnType<typeof useUiMode>["setOverride"] = () => {};
    const Grab = () => {
      setOverride = useUiMode().setOverride;
      return null;
    };
    render(
      <UiModeProvider>
        <UiModePrimitives>
          <Grab />
          <Probe />
        </UiModePrimitives>
      </UiModeProvider>
    );
    expect(screen.getByTestId("mode").textContent).toBe("mobile");
    act(() => setOverride("desktop"));
    expect(screen.getByTestId("mode").textContent).toBe("desktop");
  });

  it("a computer stays desktop until the profile switch says mobile", () => {
    stubTouchOnly(false);
    let setOverride: ReturnType<typeof useUiMode>["setOverride"] = () => {};
    const Grab = () => {
      setOverride = useUiMode().setOverride;
      return null;
    };
    render(
      <UiModeProvider>
        <UiModePrimitives>
          <Grab />
          <Probe />
        </UiModePrimitives>
      </UiModeProvider>
    );
    expect(screen.getByTestId("mode").textContent).toBe("desktop");
    act(() => setOverride("mobile"));
    expect(screen.getByTestId("mode").textContent).toBe("mobile");
  });

  it("without the bridge the primitives stay desktop (tests, stories)", () => {
    render(<Probe />);
    expect(screen.getByTestId("mode").textContent).toBe("desktop");
  });
});
