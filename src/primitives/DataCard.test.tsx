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

  describe("slots", () => {
    const follows = (a: Element, b: Element) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

    it("puts the subtitle after the name, inside the title", () => {
      render(<DataCard title="מתמטיקה" subtitle="אלון" rows={rows} />);

      const title = document.querySelector(".data-card__title") as HTMLElement;
      const subtitle = screen.getByText("אלון");
      expect(subtitle.classList.contains("data-card__subtitle")).toBe(true);
      expect(title.contains(subtitle)).toBe(true);
      expect(follows(screen.getByText("מתמטיקה"), subtitle)).toBe(true);
      // The title still names the card.
      const id = root().getAttribute("aria-labelledby") as string;
      expect(document.getElementById(id)?.textContent).toContain("מתמטיקה");
    });

    it("puts the meta before the rows, in the main part, and the aside after it", () => {
      render(
        <DataCard
          title="מתמטיקה"
          meta={[<span key="grade">כיתה א</span>]}
          aside={[<span key="type">חובה</span>]}
          rows={rows}
        />
      );

      const main = document.querySelector(".data-card__main") as HTMLElement;
      const meta = main.querySelector(".data-card__meta") as HTMLElement;
      const list = main.querySelector(".data-card__rows") as HTMLElement;
      const aside = document.querySelector(".data-card__aside") as HTMLElement;
      expect(meta.textContent).toBe("כיתה א");
      expect(main.contains(aside)).toBe(false);
      // DOM order is the visual order: no CSS reordering.
      expect(follows(meta, list)).toBe(true);
      expect(follows(main, aside)).toBe(true);
      expect(aside.textContent).toBe("חובה");
      expect(document.querySelector(".data-card__body")?.contains(main)).toBe(
        true
      );
    });

    it("leaves out the meta and the aside when the lists are empty", () => {
      render(<DataCard title="מתמטיקה" meta={[]} aside={[]} rows={rows} />);

      expect(document.querySelector(".data-card__body")).toBeNull();
    });

    it("adds no wrapper when there is no meta and no aside", () => {
      render(<DataCard title="מתמטיקה" subtitle="אלון" rows={rows} />);

      for (const name of ["body", "main", "meta", "aside"]) {
        expect(document.querySelector(`.data-card__${name}`)).toBeNull();
      }
      expect(
        root().querySelector(".ant-card-body > .data-card__rows")
      ).not.toBeNull();
    });

    it("keeps the aside when there are no rows", () => {
      render(
        <DataCard
          title="מתמטיקה"
          aside={[<span key="type">חובה</span>]}
          rows={[]}
        />
      );

      expect(document.querySelector(".data-card__aside")?.textContent).toBe(
        "חובה"
      );
      expect(document.querySelector(".data-card__rows")).toBeNull();
    });

    it("lets an item that rendered nothing be hidden by CSS", () => {
      const Nothing = () => null;
      render(
        <DataCard
          title="מתמטיקה"
          aside={[<Nothing key="a" />]}
          meta={[<Nothing key="m" />]}
          rows={rows}
        />
      );

      const item = document.querySelector(".data-card__aside-item");
      expect(item?.matches(":empty")).toBe(true);
      expect(
        document.querySelector(".data-card__meta-item")?.matches(":empty")
      ).toBe(true);
    });
  });
});
