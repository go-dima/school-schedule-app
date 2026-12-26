// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import i18n from "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { TextSearchSheet } from "./TextSearchSheet";

interface Person {
  id: string;
  name: string;
}

const PEOPLE: Person[] = [
  { id: "p1", name: "Noa Cohen" },
  { id: "p2", name: "Yoav Levi" },
  { id: "p3", name: "Dana Levi" },
];

const Demo = ({
  onSelect,
  onExtra,
}: {
  onSelect?: (p: Person | undefined) => void;
  onExtra?: (q: string) => void;
}) => {
  const [value, setValue] = useState<string | undefined>();
  return (
    <TextSearchSheet<Person>
      mode="pick"
      items={PEOPLE}
      getText={p => p.name}
      getKey={p => p.id}
      value={value}
      placeholder="pick"
      extraOption={
        onExtra
          ? { label: q => <span>{`add ${q}`}</span>, onSelect: onExtra }
          : undefined
      }
      onSelect={p => {
        setValue(p?.id);
        onSelect?.(p);
      }}
    />
  );
};

// The name button that opens the sheet: the placeholder until something
// is picked, then the picked name.
const nameButton = (name: string | RegExp = "pick") =>
  screen.getByRole("button", { name });
// Named "נקה" plus the picker's label, so two pickers can be told apart.
const clearButton = () =>
  screen.queryByRole("button", {
    name: new RegExp(`^${i18n.t("common.clear")}`),
  });
// The sheet's own search box (the only input while the sheet is open).
const search = () => screen.getByPlaceholderText("pick");
const options = () => screen.queryAllByRole("option").map(o => o.textContent);

describe("TextSearchSheet", () => {
  beforeAll(stubMatchMedia);

  it("opens on tap and lists every item", () => {
    render(<Demo />);
    expect(options()).toEqual([]);
    fireEvent.click(nameButton());
    expect(options()).toEqual(["Noa Cohen", "Yoav Levi", "Dana Levi"]);
  });

  it("shows the placeholder on the name button while nothing is picked", () => {
    render(<Demo />);
    expect(nameButton().textContent).toContain("pick");
    expect(clearButton()).toBeNull();
  });

  it("narrows by the typed text, trimmed and case-insensitive", () => {
    render(<Demo />);
    fireEvent.click(nameButton());
    fireEvent.change(search(), { target: { value: " LEVI" } });
    expect(options()).toEqual(["Yoav Levi", "Dana Levi"]);
  });

  it("picking a row reports the item and shows it on the name button", () => {
    const onSelect = vi.fn();
    render(<Demo onSelect={onSelect} />);
    fireEvent.click(nameButton());
    fireEvent.click(screen.getByRole("option", { name: "Yoav Levi" }));

    expect(onSelect).toHaveBeenCalledWith(PEOPLE[1]);
    expect(nameButton(/Yoav Levi/).textContent).toContain("Yoav Levi");
  });

  it("switches from one pick to another and keeps the clear button", () => {
    render(<Demo />);
    fireEvent.click(nameButton());
    fireEvent.click(screen.getByRole("option", { name: "Yoav Levi" }));
    fireEvent.click(nameButton(/Yoav Levi/));
    fireEvent.click(screen.getByRole("option", { name: "Dana Levi" }));

    expect(nameButton(/Dana Levi/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Yoav Levi/ })).toBeNull();
    expect(clearButton()).not.toBeNull();
  });

  it("shows no clear control while nothing is picked", () => {
    render(<Demo />);
    expect(clearButton()).toBeNull();
  });

  it("clears through a visible clear button, reporting undefined", () => {
    const onSelect = vi.fn();
    render(<Demo onSelect={onSelect} />);
    fireEvent.click(nameButton());
    fireEvent.click(screen.getByRole("option", { name: "Noa Cohen" }));
    onSelect.mockClear();

    fireEvent.click(clearButton()!);

    expect(onSelect).toHaveBeenCalledWith(undefined);
    expect(nameButton().textContent).toContain("pick");
    expect(screen.queryAllByRole("option")).toEqual([]);
    expect(clearButton()).toBeNull();
  });

  it("puts the name button before the clear button in the DOM", () => {
    render(<Demo />);
    fireEvent.click(nameButton());
    fireEvent.click(screen.getByRole("option", { name: "Noa Cohen" }));

    // In RTL the first DOM child is rightmost: the name, then "נקה".
    const order = nameButton(/Noa Cohen/).compareDocumentPosition(
      clearButton()!
    );
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("disables the name button and hides the clear button when disabled", () => {
    render(
      <TextSearchSheet<Person>
        mode="pick"
        items={PEOPLE}
        getText={p => p.name}
        getKey={p => p.id}
        value="p1"
        placeholder="pick"
        disabled
        onSelect={() => {}}
      />
    );
    expect((nameButton(/Noa Cohen/) as HTMLButtonElement).disabled).toBe(true);
    expect(clearButton()).toBeNull();
  });

  it("does not open the sheet when the clear button is tapped", () => {
    render(<Demo />);
    fireEvent.click(nameButton());
    fireEvent.click(screen.getByRole("option", { name: "Noa Cohen" }));
    fireEvent.click(clearButton()!);

    expect(screen.queryAllByRole("option")).toEqual([]);
  });

  it("lists an item whose key repeats only once", () => {
    render(
      <TextSearchSheet<Person>
        mode="pick"
        items={[...PEOPLE, { id: "p2", name: "Yoav Levi (copy)" }]}
        getText={p => p.name}
        getKey={p => p.id}
        value={undefined}
        placeholder="pick"
        onSelect={() => {}}
      />
    );
    fireEvent.click(nameButton());
    expect(options()).toEqual(["Noa Cohen", "Yoav Levi", "Dana Levi"]);
  });

  it("offers the extra row only when nothing matches", () => {
    const onExtra = vi.fn();
    render(<Demo onExtra={onExtra} />);
    fireEvent.click(nameButton());
    fireEvent.change(search(), { target: { value: "zzz" } });

    expect(options()).toEqual([]);
    // An action outside the listbox, not an option inside it.
    const extra = screen.getByRole("button", { name: "add zzz" });
    expect(extra.closest('[role="listbox"]')).toBeNull();
    fireEvent.click(extra);
    expect(onExtra).toHaveBeenCalledWith("zzz");
  });

  it("moves focus to the name button after the clear button is pressed", () => {
    render(<Demo />);
    fireEvent.click(nameButton());
    fireEvent.click(screen.getByRole("option", { name: "Noa Cohen" }));
    clearButton()!.focus();
    fireEvent.click(clearButton()!);

    expect(document.activeElement).toBe(nameButton());
  });

  it("names the clear button after the picker, starting with its visible text", () => {
    render(<Demo />);
    fireEvent.click(nameButton());
    fireEvent.click(screen.getByRole("option", { name: "Noa Cohen" }));

    expect(clearButton()!.getAttribute("aria-label")).toBe(
      `${i18n.t("common.clear")} pick`
    );
    expect(clearButton()!.textContent).toBe(i18n.t("common.clear"));
  });

  it("tells assistive tech whether the sheet is open", () => {
    render(<Demo />);
    expect(nameButton().getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(nameButton());
    expect(
      document
        .querySelector(".text-search-sheet-name")!
        .getAttribute("aria-expanded")
    ).toBe("true");
  });
});
