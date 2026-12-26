// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { Button, ConfigProvider } from "antd";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it } from "vitest";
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
    // antd with cssVar writes the height as a variable on the component's
    // own scope; read the computed value the Button's scope declares.
    const buttonHeight = (mode?: "desktop" | "mobile") => {
      // Same order as the app: the theme above, the mode provider inside it.
      const { container } = render(
        <ConfigProvider theme={theme}>
          {mode ? (
            <PrimitivesModeProvider mode={mode}>
              <Button>x</Button>
            </PrimitivesModeProvider>
          ) : (
            <Button>x</Button>
          )}
        </ConfigProvider>
      );
      const root = container.querySelector("button")!;
      const css = Array.from(document.querySelectorAll("style"))
        .map(s => s.textContent ?? "")
        .join("\n");
      const scope = Array.from(root.classList).filter(
        c => c.startsWith("css-var") || c === "app-theme"
      );
      const heights = scope.flatMap(c =>
        Array.from(
          css.matchAll(
            new RegExp(`\\.${c}\\s*\\{[^}]*--ant-control-height:(\\d+)px`, "g")
          )
        ).map(m => Number(m[1]))
      );
      return heights[heights.length - 1];
    };

    it("is antd's 32px with no provider and in desktop mode", () => {
      expect(buttonHeight()).toBe(32);
      cleanup();
      expect(buttonHeight("desktop")).toBe(32);
    });

    it("is 44px in mobile mode", () => {
      expect(buttonHeight("mobile")).toBe(44);
    });
  });
});
