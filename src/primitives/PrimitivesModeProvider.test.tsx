// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it } from "vitest";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";
import { usePrimitivesMode } from "./PrimitivesModeContext";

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
});
