// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AppAlert } from "./AppAlert";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";

describe("AppAlert", () => {
  afterEach(cleanup);

  it("adds the app-alert class to antd's alert", () => {
    render(<AppAlert message="שמירה נכשלה" type="error" />);
    const alert = screen.getByRole("alert");
    expect(alert.classList.contains("ant-alert")).toBe(true);
    expect(alert.classList.contains("app-alert")).toBe(true);
  });

  it("keeps a caller's className next to its own", () => {
    render(<AppAlert message="מידע" className="extra" />);
    const alert = screen.getByRole("alert");
    expect(alert.classList.contains("app-alert")).toBe(true);
    expect(alert.classList.contains("extra")).toBe(true);
  });

  it("renders nothing in mobile mode when hideInCompact is set", () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <AppAlert message="הסבר" type="info" hideInCompact />
      </PrimitivesModeProvider>
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("renders in desktop mode when hideInCompact is set", () => {
    render(
      <PrimitivesModeProvider mode="desktop">
        <AppAlert message="הסבר" type="info" hideInCompact />
      </PrimitivesModeProvider>
    );
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("renders in mobile mode without hideInCompact", () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <AppAlert message="שמירה נכשלה" type="error" />
      </PrimitivesModeProvider>
    );
    expect(screen.getByRole("alert")).toBeTruthy();
  });
});
