// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AppAlert } from "./AppAlert";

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
});
