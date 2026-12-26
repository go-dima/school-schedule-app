// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataCard } from "./DataCard";

const rows = [
  { key: "teacher", label: "מורה", value: "דנה לוי" },
  { key: "room", label: "חדר", value: "12" },
];

const root = () => document.querySelector(".data-card") as HTMLElement;

describe("DataCard", () => {
  afterEach(cleanup);

  it("renders the title, then the actions, then the rows", () => {
    render(
      <DataCard title="מתמטיקה" actions={<button>עוד</button>} rows={rows} />
    );

    const title = screen.getByText("מתמטיקה");
    const action = screen.getByRole("button", { name: "עוד" });
    const list = document.querySelector(".data-card__rows") as HTMLElement;

    expect(title.classList.contains("data-card__title")).toBe(true);
    expect(action.closest(".data-card__actions")).not.toBeNull();
    // DOM order is the visual order: no CSS reordering.
    const order = [title, action, list];
    for (let i = 0; i < order.length - 1; i++) {
      expect(
        order[i].compareDocumentPosition(order[i + 1]) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    }
  });

  it("renders each row as a label (dt) and a value (dd), in order", () => {
    render(<DataCard title="מתמטיקה" rows={rows} />);

    const list = document.querySelector("dl") as HTMLElement;
    expect([...list.querySelectorAll("dt")].map(dt => dt.textContent)).toEqual([
      "מורה",
      "חדר",
    ]);
    expect([...list.querySelectorAll("dd")].map(dd => dd.textContent)).toEqual([
      "דנה לוי",
      "12",
    ]);
    for (const dt of list.querySelectorAll("dt")) {
      expect(dt.nextElementSibling?.tagName).toBe("DD");
    }
  });

  it("has no actions slot and no list when there are none", () => {
    render(<DataCard title="מתמטיקה" rows={[]} />);

    expect(document.querySelector(".data-card__actions")).toBeNull();
    expect(document.querySelector("dl")).toBeNull();
  });

  it("puts className, tabIndex and the handlers on the root", () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <DataCard
        title="מתמטיקה"
        rows={rows}
        className="extra"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={onKeyDown}
      />
    );

    expect(root().classList.contains("extra")).toBe(true);
    expect(root().getAttribute("tabindex")).toBe("0");
    fireEvent.click(screen.getByText("מורה"));
    fireEvent.keyDown(root(), { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it("keeps a row with no label out of the dl, in its place", () => {
    render(
      <DataCard
        title="מתמטיקה"
        rows={[rows[0], { key: "time", value: "08:00" }, rows[1]]}
      />
    );

    // Every dd has its dt: a label-less value is not a dd.
    for (const dd of document.querySelectorAll("dd")) {
      expect(dd.previousElementSibling?.tagName).toBe("DT");
    }
    const bare = screen.getByText("08:00");
    expect(bare.closest("dl")).toBeNull();
    // Order is kept: first row, the bare value, last row.
    const order = [screen.getByText("דנה לוי"), bare, screen.getByText("12")];
    for (let i = 0; i < order.length - 1; i++) {
      expect(
        order[i].compareDocumentPosition(order[i + 1]) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    }
  });

  it("is named by its title", () => {
    render(<DataCard title="מתמטיקה" rows={rows} />);

    const id = root().getAttribute("aria-labelledby");
    expect(id).toBeTruthy();
    expect(document.getElementById(id as string)?.textContent).toBe("מתמטיקה");
  });
});
