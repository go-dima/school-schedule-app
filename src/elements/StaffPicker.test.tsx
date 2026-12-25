// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { PrimitivesModeProvider } from "@/primitives";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { StaffMember } from "@/types";
import i18n from "../utils/i18n";
import {
  pressEnter,
  shownText,
  stubMatchMedia,
  visibleOptionElements,
  visibleOptions,
} from "../testUtils/antdDom";
import { StaffPicker } from "./StaffPicker";

// Service order: staff with lessons first, then the rest (grayed).
const members: StaffMember[] = [
  { key: { kind: "user", id: "user-1" }, label: "אורית שמש", teaches: true },
  {
    key: { kind: "name", name: "Dana Levi" },
    label: "Dana Levi",
    teaches: true,
  },
  { key: { kind: "user", id: "user-2" }, label: "מירב אלון", teaches: false },
];

const Controlled = ({
  initial,
  onChange,
  mode = "desktop",
}: {
  initial?: string;
  onChange?: (v: string | undefined) => void;
  mode?: "desktop" | "mobile";
}) => {
  const [value, setValue] = useState<string | undefined>(initial);
  return (
    <PrimitivesModeProvider mode={mode}>
      <StaffPicker
        members={members}
        value={value}
        onChange={v => {
          setValue(v);
          onChange?.(v);
        }}
        placeholder="בחר איש צוות"
      />
    </PrimitivesModeProvider>
  );
};

const input = () => screen.getByRole("combobox") as HTMLInputElement;
const type = (value: string) =>
  fireEvent.change(input(), { target: { value } });
// Grayed: the option itself or its rendered content carries the class.
const isGrayed = (option: HTMLElement) =>
  option.classList.contains("staff-option--no-lessons") ||
  !!option.querySelector(".staff-option--no-lessons");

describe("StaffPicker", () => {
  beforeAll(stubMatchMedia);

  it("lists every member on open, grayed no-lesson staff last", () => {
    render(<Controlled />);
    fireEvent.mouseDown(input());

    expect(visibleOptions()).toEqual(["אורית שמש", "Dana Levi", "מירב אלון"]);
    expect(visibleOptionElements().map(isGrayed)).toEqual([false, false, true]);
  });

  it("narrows the options to labels containing the typed text", () => {
    render(<Controlled />);
    fireEvent.mouseDown(input());
    type("מי");

    expect(visibleOptions()).toEqual(["מירב אלון"]);
  });

  it("matches case-insensitively", () => {
    render(<Controlled />);
    fireEvent.mouseDown(input());
    type("dana");

    expect(visibleOptions()).toEqual(["Dana Levi"]);
  });

  it("trims the typed text", () => {
    render(<Controlled />);
    fireEvent.mouseDown(input());
    type(" dana ");

    expect(visibleOptions()).toEqual(["Dana Levi"]);
  });

  it("selects the clicked member and reports its param", () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    fireEvent.mouseDown(input());
    type("מי");
    fireEvent.click(visibleOptionElements()[0]);

    expect(onChange).toHaveBeenLastCalledWith("user-2");
    expect(shownText()).toBe("מירב אלון");
  });

  it("picks the highlighted option on Enter", () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    fireEvent.mouseDown(input());
    type("dana");
    pressEnter(input());

    expect(onChange).toHaveBeenLastCalledWith("Dana Levi");
  });

  it("keeps the selection while typing and shows it again on blur", () => {
    const onChange = vi.fn();
    render(<Controlled initial="user-1" onChange={onChange} />);
    expect(shownText()).toBe("אורית שמש");

    fireEvent.mouseDown(input());
    type("xyz");
    fireEvent.blur(input());

    expect(onChange).not.toHaveBeenCalled();
    expect(shownText()).toBe("אורית שמש");
  });

  it("does not gray the selected value itself", () => {
    render(<Controlled initial="user-2" />);

    const selected = document.querySelector(".ant-select-selector")!;
    expect(selected.textContent).toBe("מירב אלון");
    expect(selected.querySelector(".staff-option--no-lessons")).toBeNull();
  });

  it("clears to undefined", () => {
    const onChange = vi.fn();
    render(<Controlled initial="user-1" onChange={onChange} />);
    fireEvent.mouseDown(document.querySelector(".ant-select-clear")!);

    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(shownText()).toBe("");
  });

  it("shows an unknown param as-is", () => {
    render(<Controlled initial="מורה שלא ברשימה" />);

    expect(shownText()).toBe("מורה שלא ברשימה");
  });

  describe("in mobile mode (a bottom sheet)", () => {
    const nameButton = (name: string | RegExp = /בחר איש צוות/) =>
      screen.getByRole("button", { name });
    const clearButton = () =>
      screen.getByRole("button", {
        name: new RegExp(`^${i18n.t("common.clear")}`),
      });
    const sheetOptions = () =>
      screen.getAllByRole("option").map(o => o.textContent);

    it("opens a bottom sheet listing the members in service order", () => {
      render(<Controlled mode="mobile" />);
      fireEvent.click(nameButton());

      expect(document.querySelector(".ant-select")).toBeNull();
      expect(sheetOptions()).toEqual(["אורית שמש", "Dana Levi", "מירב אלון"]);
      expect(screen.getAllByRole("option").map(o => isGrayed(o))).toEqual([
        false,
        false,
        true,
      ]);
    });

    it("narrows by the typed text, case-insensitive", () => {
      render(<Controlled mode="mobile" />);
      fireEvent.click(nameButton());
      const search = screen.getByPlaceholderText("בחר איש צוות");

      fireEvent.change(search, { target: { value: "מי" } });
      expect(sheetOptions()).toEqual(["מירב אלון"]);
      fireEvent.change(search, { target: { value: "dana" } });
      expect(sheetOptions()).toEqual(["Dana Levi"]);
    });

    it("reports the picked member's param and shows the name", () => {
      const onChange = vi.fn();
      render(<Controlled mode="mobile" onChange={onChange} />);
      fireEvent.click(nameButton());
      fireEvent.click(screen.getByRole("option", { name: "אורית שמש" }));
      expect(onChange).toHaveBeenLastCalledWith("user-1");

      fireEvent.click(nameButton(/אורית שמש/));
      fireEvent.click(screen.getByRole("option", { name: "Dana Levi" }));
      expect(onChange).toHaveBeenLastCalledWith("Dana Levi");
      expect(nameButton(/Dana Levi/)).toBeTruthy();
      expect(clearButton()).toBeTruthy();
    });

    it("clears to undefined with נקה", () => {
      const onChange = vi.fn();
      render(<Controlled mode="mobile" initial="user-1" onChange={onChange} />);
      fireEvent.click(clearButton());

      expect(onChange).toHaveBeenLastCalledWith(undefined);
      expect(nameButton()).toBeTruthy();
    });
  });
});
