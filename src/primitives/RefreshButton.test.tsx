// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import i18n from "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { RefreshButton } from "./RefreshButton";

const name = () => i18n.t("common.actions.refresh");
const button = () =>
  screen.getByRole("button", { name: new RegExp(name()) }) as HTMLButtonElement;

describe("RefreshButton", () => {
  beforeAll(stubMatchMedia);

  it("is the refresh action with its text", () => {
    render(<RefreshButton />);

    expect(button().textContent).toContain(name());
    expect(button().classList.contains("ant-btn-icon-only")).toBe(false);
  });

  it("is an icon with the label as its name and title when iconOnly", () => {
    render(<RefreshButton iconOnly />);

    expect(button().textContent).toBe("");
    expect(button().getAttribute("aria-label")).toBe(name());
    expect(button().title).toBe(name());
    expect(button().classList.contains("ant-btn-icon-only")).toBe(true);
  });

  it("uses a given label", () => {
    render(<RefreshButton label="טען מחדש" iconOnly />);

    expect(screen.getByRole("button", { name: "טען מחדש" }).title).toBe(
      "טען מחדש"
    );
  });

  it.each([false, true])(
    "calls onRefresh, shows loading, and locks when disabled (iconOnly %s)",
    iconOnly => {
      const onRefresh = vi.fn();
      const { rerender } = render(
        <RefreshButton iconOnly={iconOnly} onRefresh={onRefresh} />
      );
      fireEvent.click(button());
      expect(onRefresh).toHaveBeenCalledTimes(1);

      rerender(
        <RefreshButton iconOnly={iconOnly} onRefresh={onRefresh} refreshing />
      );
      expect(button().classList.contains("ant-btn-loading")).toBe(true);

      rerender(
        <RefreshButton iconOnly={iconOnly} onRefresh={onRefresh} disabled />
      );
      expect(button().disabled).toBe(true);
    }
  );
});
