// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { Avatar, Button, ConfigProvider, Spin } from "antd";
import type React from "react";
import { createPortal } from "react-dom";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";
import { usePrimitivesMode } from "./PrimitivesModeContext";
import { theme } from "./theme";

const Probe = ({ id }: { id: string }) => {
  const mode = usePrimitivesMode();
  return <span data-testid={id}>{mode}</span>;
};

const PortalProbe = () => createPortal(<Probe id="portal" />, document.body);

describe("PrimitivesMode", () => {
  afterEach(cleanup);

  it("is desktop with no provider", () => {
    render(<Probe id="probe" />);
    expect(screen.getByTestId("probe").textContent).toBe("desktop");
  });

  it("is mobile inside a mobile provider", () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <Probe id="probe" />
      </PrimitivesModeProvider>
    );
    expect(screen.getByTestId("probe").textContent).toBe("mobile");
  });

  it("lets a nested provider override the outer one", () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <PrimitivesModeProvider mode="desktop">
          <Probe id="inner" />
        </PrimitivesModeProvider>
        <Probe id="outer" />
      </PrimitivesModeProvider>
    );
    expect(screen.getByTestId("inner").textContent).toBe("desktop");
    expect(screen.getByTestId("outer").textContent).toBe("mobile");
  });

  it("reaches a portal (sheets and modals render there)", () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <PortalProbe />
      </PrimitivesModeProvider>
    );
    expect(screen.getByTestId("portal").textContent).toBe("mobile");
  });

  describe("antd control height", () => {
    // antd's Avatar reads matchMedia for its responsive sizes; jsdom has none.
    beforeAll(() => {
      window.matchMedia ??= (() => ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
      })) as unknown as typeof window.matchMedia;
    });

    // antd with cssVar writes tokens as variables on the component's own
    // scope; read the value the rendered element's scope declares.
    const scopeVar = (
      element: React.ReactElement,
      selector: string,
      variable: string,
      mode?: "desktop" | "mobile"
    ) => {
      // Same order as the app: the theme above, the mode provider inside it.
      const { container } = render(
        <ConfigProvider theme={theme}>
          {mode ? (
            <PrimitivesModeProvider mode={mode}>
              {element}
            </PrimitivesModeProvider>
          ) : (
            element
          )}
        </ConfigProvider>
      );
      const root = container.querySelector(selector)!;
      const css = Array.from(document.querySelectorAll("style"))
        .map(s => s.textContent ?? "")
        .join("\n");
      const scope = Array.from(root.classList).filter(
        c => c.startsWith("css-var") || c === "app-theme"
      );
      const values = scope.flatMap(c =>
        Array.from(
          css.matchAll(
            new RegExp(
              `\\.${c}(?:\\.[\\w-]+)?\\s*\\{[^}]*--ant-${variable}:([\\d.]+)px`,
              "g"
            )
          )
        ).map(m => parseFloat(m[1]))
      );
      return values[values.length - 1];
    };
    const buttonHeight = (mode?: "desktop" | "mobile") =>
      scopeVar(<Button>x</Button>, "button", "control-height", mode);
    const avatarSize = (mode?: "desktop" | "mobile") =>
      scopeVar(<Avatar />, ".ant-avatar", "avatar-container-size", mode);

    const spinDot = (variable: string, mode: "desktop" | "mobile") =>
      scopeVar(<Spin />, ".ant-spin", variable, mode);

    it("is antd's 32px with no provider and in desktop mode", () => {
      expect(buttonHeight()).toBe(32);
      cleanup();
      expect(buttonHeight("desktop")).toBe(32);
    });

    it("is 44px in mobile mode", () => {
      expect(buttonHeight("mobile")).toBe(44);
    });

    it("does not grow an avatar: antd sizes it from controlHeight", () => {
      expect(avatarSize("desktop")).toBe(32);
      cleanup();
      expect(avatarSize("mobile")).toBe(32);
    });

    it.each(["spin-dot-size", "spin-dot-size-sm", "spin-dot-size-lg"])(
      "does not grow a spinner: antd sizes %s from the control heights",
      variable => {
        const desktop = spinDot(variable, "desktop");
        cleanup();
        expect(desktop).toBeGreaterThan(0);
        expect(spinDot(variable, "mobile")).toBe(desktop);
      }
    );
  });
});
