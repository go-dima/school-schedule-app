// @vitest-environment jsdom
import type React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { AppTable } from "./AppTable";
import type { AppTableColumn, AppTableColumns } from "./AppTable";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";

interface Row {
  id: string;
  name: string;
}

const rows: Row[] = [
  { id: "a", name: "מתמטיקה" },
  { id: "b", name: "אנגלית" },
  { id: "c", name: "מדעים" },
];
const columns = [
  { title: "שם", dataIndex: "name", key: "name" },
  {
    title: "פעולות",
    key: "actions",
    render: () => <button>עוד</button>,
  },
];

const row = (key: string) =>
  document.querySelector(
    `.ant-table-row[data-row-key="${key}"]`
  ) as HTMLElement;
const table = () => document.querySelector(".app-table") as HTMLElement;
const pagerTotal = () =>
  document.querySelector(".ant-pagination-total-text")?.textContent;

describe("AppTable", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("calls onRowClick on a click and on Enter or Space", () => {
    const onRowClick = vi.fn();
    render(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
        onRowClick={onRowClick}
      />
    );

    fireEvent.click(row("a"));
    fireEvent.keyDown(row("b"), { key: "Enter" });
    fireEvent.keyDown(row("c"), { key: " " });
    fireEvent.keyDown(row("c"), { key: "a" });
    fireEvent.keyDown(row("c"), { key: "Enter", repeat: true });
    fireEvent.keyDown(row("c"), { key: "Enter", ctrlKey: true });

    expect(onRowClick.mock.calls.map(([record]) => record.id)).toEqual([
      "a",
      "b",
      "c",
    ]);
    expect(row("a").tabIndex).toBe(0);
    expect(row("a").classList.contains("app-table__row--clickable")).toBe(true);
  });

  it("leaves a click on a button inside the row to the button", () => {
    const onRowClick = vi.fn();
    render(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
        onRowClick={onRowClick}
      />
    );

    fireEvent.click(row("a").querySelector("button") as HTMLElement);
    expect(onRowClick).not.toHaveBeenCalled();
    fireEvent.click(row("a").querySelector("td") as HTMLElement);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("leaves Enter on a button inside the row to the button", () => {
    const onRowClick = vi.fn();
    render(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
        onRowClick={onRowClick}
      />
    );

    const button = row("a").querySelector("button") as HTMLElement;
    // fireEvent returns false when the default (page scroll) was prevented.
    expect(fireEvent.keyDown(button, { key: " " })).toBe(true);
    fireEvent.keyDown(button, { key: "Enter" });

    expect(onRowClick).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(row("a"), { key: " " })).toBe(false);
  });

  it("makes no tab stops without onRowClick", () => {
    render(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
      />
    );

    expect(row("a").hasAttribute("tabindex")).toBe(false);
    expect(row("a").classList.contains("app-table__row--clickable")).toBe(
      false
    );
  });

  it("shows the range, the total and the noun in the pager", () => {
    render(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={{ pageSize: 2, noun: "שיעורים", unfilteredTotal: 3 }}
      />
    );

    expect(pagerTotal()).toBe("1-2 מתוך 3 שיעורים");
    expect(document.querySelector(".ant-pagination-options")).toBeTruthy();
  });

  it("adds the unfiltered total when rows are filtered out", () => {
    render(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={{ pageSize: 20, noun: "שיעורים", unfilteredTotal: 10 }}
      />
    );

    expect(pagerTotal()).toBe('1-3 מתוך 3 שיעורים (10 סה"כ)');
  });

  it("is small and plain by default, with the caller's class", () => {
    render(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
        className="extra"
      />
    );

    expect(table().classList.contains("extra")).toBe(true);
    expect(table().classList.contains("app-table--card")).toBe(false);
    expect(document.querySelector(".ant-table-small")).toBeTruthy();
  });

  it("adds the card class for the card variant", () => {
    render(
      <AppTable<Row>
        variant="card"
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
      />
    );

    expect(table().classList.contains("app-table--card")).toBe(true);
    expect(screen.getByText("מתמטיקה")).toBeTruthy();
  });

  it("ignores the card hints on desktop: the same table, no warning", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const hinted: AppTableColumns<Row> = [
      { title: "שם", dataIndex: "name", key: "name", card: "title" },
      { title: "מורה", dataIndex: "name", key: "t", card: "subtitle" },
      { title: "שכבה", dataIndex: "name", key: "g", card: "meta" },
      { title: "זמן", dataIndex: "name", key: "l", card: "line" },
      {
        title: "סוג",
        dataIndex: "name",
        key: "a",
        card: "aside",
        cardOrder: 1,
      },
    ];
    render(
      <AppTable<Row>
        columns={hinted}
        dataSource={rows}
        rowKey="id"
        pagination={false}
      />
    );

    expect(document.querySelectorAll("th")).toHaveLength(5);
    expect(document.querySelectorAll("tbody tr")).toHaveLength(3);
    expect(document.querySelector(".data-card")).toBeNull();
    expect(
      error.mock.calls.filter(([message]) =>
        /card|unknown prop/i.test(String(message))
      )
    ).toEqual([]);
    error.mockRestore();
  });
});

describe("AppTable in mobile mode", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  interface Slot {
    id: string;
    title: string;
    teacher: string | null;
    time: number;
    createdAt: string;
  }
  const slots: Slot[] = [
    { id: "a", title: "ב", teacher: "דנה", time: 2, createdAt: "2026-01-01" },
    { id: "b", title: "א", teacher: null, time: 3, createdAt: "2026-03-01" },
    { id: "c", title: "ב", teacher: "יוסי", time: 1, createdAt: "2026-02-01" },
    { id: "d", title: "ג", teacher: "רונית", time: 1, createdAt: "2026-04-01" },
    { id: "e", title: "ד", teacher: "מיכל", time: 1, createdAt: "2026-05-01" },
  ];
  const slotColumns = [
    { title: "שיעור", dataIndex: "title", key: "title" },
    {
      title: "מורה",
      dataIndex: "teacher",
      key: "teacher",
      render: (teacher: string | null) => teacher,
    },
    { title: "פעולות", key: "actions", render: () => <button>עוד</button> },
  ];

  const renderMobile = (ui: React.ReactElement) =>
    render(<PrimitivesModeProvider mode="mobile">{ui}</PrimitivesModeProvider>);
  const cards = () => [...document.querySelectorAll<HTMLElement>(".data-card")];
  const titles = () =>
    cards().map(c => c.querySelector(".data-card__title")?.textContent);

  // First on purpose: rc-table warns once per page (warningOnce), so a later
  // test would not see the warning.
  it("does not warn about column widths", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    renderMobile(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
      />
    );

    expect(
      error.mock.calls.filter(([message]) =>
        /fixed `width`/.test(String(message))
      )
    ).toEqual([]);
    error.mockRestore();
  });

  it("shows a card per row, not a table", () => {
    renderMobile(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
      />
    );

    expect(document.querySelector("table")).toBeNull();
    expect(document.querySelector(".ant-table-thead")).toBeNull();
    expect(titles()).toEqual(["מתמטיקה", "אנגלית", "מדעים"]);
    expect(
      document.querySelector(".data-card__actions button")?.textContent
    ).toBe("עוד");
  });

  it("maps the first column to the title, key actions to the corner and the rest to label and value", () => {
    renderMobile(
      <AppTable<Slot>
        columns={slotColumns}
        dataSource={[slots[0]]}
        rowKey="id"
        pagination={false}
      />
    );

    const card = cards()[0];
    expect(card.querySelector(".data-card__title")?.textContent).toBe("ב");
    expect(card.querySelector(".data-card__actions")?.textContent).toBe("עוד");
    expect([...card.querySelectorAll("dt")].map(dt => dt.textContent)).toEqual([
      "מורה",
    ]);
    expect([...card.querySelectorAll("dd")].map(dd => dd.textContent)).toEqual([
      "דנה",
    ]);
    expect(card.getAttribute("role")).toBe("listitem");
    expect(document.querySelector("[role='list']")).toBeTruthy();
  });

  it("takes the column that says card: title as the title, wherever it is", () => {
    renderMobile(
      <AppTable<Slot>
        columns={[
          { title: "מורה", dataIndex: "teacher", key: "teacher" },
          { title: "שיעור", dataIndex: "title", key: "title", card: "title" },
        ]}
        dataSource={[slots[0]]}
        rowKey="id"
        pagination={false}
      />
    );

    const card = cards()[0];
    expect(card.querySelector(".data-card__title")?.textContent).toBe("ב");
    expect([...card.querySelectorAll("dt")].map(dt => dt.textContent)).toEqual([
      "מורה",
    ]);
  });

  it("keeps the first unhinted column as the title when none says so", () => {
    renderMobile(
      <AppTable<Slot>
        columns={[
          { title: "מורה", dataIndex: "teacher", key: "teacher" },
          { title: "שיעור", dataIndex: "title", key: "title" },
        ]}
        dataSource={[slots[0]]}
        rowKey="id"
        pagination={false}
      />
    );

    expect(cards()[0].querySelector(".data-card__title")?.textContent).toBe(
      "דנה"
    );
  });

  it("starts in the default sort, one key or several", () => {
    const { unmount } = renderMobile(
      <AppTable<Slot>
        columns={[
          {
            title: "שיעור",
            dataIndex: "title",
            key: "title",
            sorter: {
              compare: (a, b) => a.title.localeCompare(b.title),
              multiple: 1,
            },
            defaultSortOrder: "ascend",
          },
          {
            title: "זמן",
            dataIndex: "time",
            key: "time",
            sorter: { compare: (a, b) => a.time - b.time, multiple: 2 },
            defaultSortOrder: "ascend",
          },
        ]}
        dataSource={slots}
        rowKey="id"
        pagination={false}
      />
    );
    // The higher `multiple` (time) is the first key, the title breaks ties.
    expect(titles()).toEqual(["ב", "ג", "ד", "ב", "א"]);
    expect(cards().map(c => c.querySelector("dd")?.textContent)).toEqual([
      "1",
      "1",
      "1",
      "2",
      "3",
    ]);
    unmount();

    renderMobile(
      <AppTable<Slot>
        columns={[
          { title: "שיעור", dataIndex: "title", key: "title" },
          {
            title: "נוצר",
            dataIndex: "createdAt",
            key: "createdAt",
            sorter: (a, b) => a.createdAt.localeCompare(b.createdAt),
            defaultSortOrder: "descend",
          },
        ]}
        dataSource={slots}
        rowKey="id"
        pagination={false}
      />
    );
    expect(titles()).toEqual(["ד", "ג", "א", "ב", "ב"]);
  });

  it("keeps the source order without a sorter", () => {
    renderMobile(
      <AppTable<Slot>
        columns={slotColumns}
        dataSource={slots}
        rowKey="id"
        pagination={false}
      />
    );
    expect(titles()).toEqual(["ב", "א", "ב", "ג", "ד"]);
  });

  it("pages the cards with the app's pager", () => {
    renderMobile(
      <AppTable<Slot>
        columns={slotColumns}
        dataSource={slots}
        rowKey="id"
        pagination={{ pageSize: 2, noun: "שיעורים" }}
      />
    );

    expect(cards()).toHaveLength(2);
    expect(titles()).toEqual(["ב", "א"]);
    expect(pagerTotal()).toBe("1-2 מתוך 5 שיעורים");
    // A phone has no room for the quick jumper.
    expect(
      document.querySelector(".ant-pagination-options-quick-jumper")
    ).toBeNull();

    fireEvent.click(
      document.querySelector(".ant-pagination-next") as HTMLElement
    );
    expect(titles()).toEqual(["ב", "ג"]);
    expect(pagerTotal()).toBe("3-4 מתוך 5 שיעורים");
  });

  it("opens a row from its card: click, Enter, Space, and not other keys", () => {
    const onRowClick = vi.fn();
    renderMobile(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
        onRowClick={onRowClick}
      />
    );
    const [a, b, c] = cards();

    fireEvent.click(a);
    fireEvent.keyDown(b, { key: "Enter" });
    fireEvent.keyDown(c, { key: " " });
    fireEvent.keyDown(c, { key: "a" });
    fireEvent.keyDown(c, { key: "Enter", repeat: true });
    fireEvent.keyDown(c, { key: "Enter", ctrlKey: true });

    expect(onRowClick.mock.calls.map(([record]) => record.id)).toEqual([
      "a",
      "b",
      "c",
    ]);
    expect(a.tabIndex).toBe(0);
  });

  it("leaves a click or Enter on a button in the card to the button", () => {
    const onRowClick = vi.fn();
    renderMobile(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
        onRowClick={onRowClick}
      />
    );
    const button = cards()[0].querySelector("button") as HTMLElement;

    fireEvent.click(button);
    expect(fireEvent.keyDown(button, { key: " " })).toBe(true);
    fireEvent.keyDown(button, { key: "Enter" });
    expect(onRowClick).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(cards()[0], { key: " " })).toBe(false);
  });

  it("makes no tab stops without onRowClick", () => {
    renderMobile(
      <AppTable<Row>
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
      />
    );

    expect(cards()[0].hasAttribute("tabindex")).toBe(false);
  });

  it("shows the spinner while loading", () => {
    renderMobile(
      <AppTable<Row>
        loading
        columns={columns}
        dataSource={[]}
        rowKey="id"
        pagination={false}
      />
    );

    expect(document.querySelector(".ant-spin-spinning")).toBeTruthy();
  });

  it("shows locale.emptyText, a string or a node, or antd's table empty, in a centred block", () => {
    const { unmount } = renderMobile(
      <AppTable<Row>
        columns={columns}
        dataSource={[]}
        rowKey="id"
        pagination={false}
        locale={{ emptyText: "אין שיעורים" }}
      />
    );
    const text = screen.getByText("אין שיעורים");
    expect(text.closest(".app-table-cards__empty")).not.toBeNull();
    expect(cards()).toHaveLength(0);
    unmount();

    const node = renderMobile(
      <AppTable<Row>
        columns={columns}
        dataSource={[]}
        rowKey="id"
        pagination={false}
        locale={{ emptyText: <button>הוסף</button> }}
      />
    );
    expect(
      screen
        .getByRole("button", { name: "הוסף" })
        .closest(".app-table-cards__empty")
    ).not.toBeNull();
    node.unmount();

    renderMobile(
      <AppTable<Row>
        columns={columns}
        dataSource={[]}
        rowKey="id"
        pagination={false}
      />
    );
    expect(
      document.querySelector(".app-table-cards__empty .ant-empty")
    ).toBeTruthy();
    // The simple image, as the desktop table's empty state (not the box).
    expect(
      document.querySelector(".ant-empty-image svg")?.getAttribute("viewBox")
    ).toBe("0 0 64 41");
  });

  it("leaves out a row whose value is empty, and the label of a column with no text title", () => {
    renderMobile(
      <AppTable<Slot>
        columns={[
          ...slotColumns.slice(0, 2),
          { title: <b>זמן</b>, dataIndex: "time", key: "time" },
        ]}
        dataSource={[slots[1], slots[0]]}
        rowKey="id"
        pagination={false}
      />
    );
    const [noTeacher, withTeacher] = cards();

    // teacher is null on the first: only the time (no label, so a bare
    // value, not a dd) is left.
    expect(noTeacher.querySelector("dl")).toBeNull();
    expect(noTeacher.querySelector(".data-card__rows")?.textContent).toBe("3");
    expect(withTeacher.querySelectorAll("dd")).toHaveLength(1);
    expect(withTeacher.querySelectorAll("dt")).toHaveLength(1);
    expect(
      withTeacher.querySelector(".data-card__rows")?.textContent
    ).toContain("2");
  });

  it("ignores scroll and the card variant, and keeps the caller's class", () => {
    renderMobile(
      <AppTable<Row>
        variant="card"
        scroll={{ x: 1000 }}
        className="extra"
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={false}
      />
    );

    expect(table().classList.contains("extra")).toBe(true);
    expect(table().classList.contains("app-table--card")).toBe(false);
    expect(document.querySelector(".ant-table-content")).toBeNull();
    expect(document.querySelector("[style*='overflow']")).toBeNull();
  });

  describe("card hints", () => {
    interface Class {
      id: string;
      title: string;
      teacher: string | null;
      grade: string | null;
      count: number;
      time: string;
      type: string | null;
      room: string | null;
    }
    const klass: Class = {
      id: "a",
      title: "אמנות",
      teacher: "אלון",
      grade: "א-ב",
      count: 3,
      time: "ראשון 08:00",
      type: "חובה",
      room: "12",
    };
    const hinted: AppTableColumn<Class>[] = [
      { title: "שם", dataIndex: "title", key: "title" },
      { title: "מורה", dataIndex: "teacher", key: "teacher", card: "subtitle" },
      { title: "שכבה", dataIndex: "grade", key: "grade", card: "meta" },
      { title: "נרשמים", dataIndex: "count", key: "count", card: "meta" },
      { title: "זמן", dataIndex: "time", key: "time", card: "line" },
      { title: "סוג", dataIndex: "type", key: "type", card: "aside" },
      { title: "חדר", dataIndex: "room", key: "room" },
      { title: "פעולות", key: "actions", render: () => <button>עוד</button> },
    ];
    const show = (record: Class, columns = hinted) =>
      renderMobile(
        <AppTable<Class>
          columns={columns}
          dataSource={[record]}
          rowKey="id"
          pagination={false}
        />
      );
    const text = (selector: string) =>
      document.querySelector(selector)?.textContent;

    it("puts each hinted column in its slot", () => {
      show(klass);

      expect(text(".data-card__title")).toBe("אמנותאלון");
      expect(text(".data-card__subtitle")).toBe("אלון");
      expect(
        [...document.querySelectorAll(".data-card__meta-item")].map(
          item => item.textContent
        )
      ).toEqual(["א-ב", "3"]);
      expect(text(".data-card__aside")).toBe("חובה");
      expect(text(".data-card__actions")).toBe("עוד");
    });

    it("orders the columns of a slot by cardOrder, then by table order", () => {
      show(klass, [
        { title: "שם", dataIndex: "title", key: "title" },
        {
          title: "נרשמים",
          dataIndex: "count",
          key: "count",
          card: "aside",
          cardOrder: 1,
        },
        { title: "שכבה", dataIndex: "grade", key: "grade", card: "aside" },
        { title: "סוג", dataIndex: "type", key: "type", card: "aside" },
        {
          title: "חדר",
          dataIndex: "room",
          key: "room",
          card: "aside",
          cardOrder: -1,
        },
      ]);

      expect(
        [...document.querySelectorAll(".data-card__aside-item")].map(
          item => item.textContent
        )
      ).toEqual(["12", "א-ב", "חובה", "3"]);
    });

    it("shows a line as a bare row before the labelled rows", () => {
      show(klass);

      const rows = document.querySelector(".data-card__rows") as HTMLElement;
      const [line, group] = [...rows.children];
      expect(line.textContent).toBe("ראשון 08:00");
      expect(line.tagName).toBe("DIV");
      expect(line.querySelector("dt")).toBeNull();
      expect(group.tagName).toBe("DL");
      expect(group.textContent).toBe("חדר12");
    });

    it("takes the first column without a hint as the title, wherever it is", () => {
      show(klass, [hinted[1], hinted[0], ...hinted.slice(2)]);

      expect(text(".data-card__name")).toBe("אמנות");
    });

    it("skips a hinted value that is empty", () => {
      show({ ...klass, teacher: null, grade: null, type: null });

      expect(document.querySelector(".data-card__subtitle")).toBeNull();
      expect(
        [...document.querySelectorAll(".data-card__meta-item")].map(
          item => item.textContent
        )
      ).toEqual(["3"]);
      expect(document.querySelector(".data-card__aside")).toBeNull();
    });

    it("leaves out the meta, the aside and the line when none has a value", () => {
      show({ ...klass, grade: null, count: 0, time: "", type: null }, [
        ...hinted.slice(0, 2),
        hinted[2],
        hinted[4],
        hinted[5],
        hinted[6],
      ]);

      expect(document.querySelector(".data-card__meta")).toBeNull();
      expect(document.querySelector(".data-card__aside")).toBeNull();
      expect(
        document.querySelector(".data-card__rows")?.children[0]?.tagName
      ).toBe("DL");
    });

    it("does not pass the hint to antd", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      show(klass);

      expect(
        error.mock.calls.filter(([message]) =>
          /card|unknown prop|fixed `width`/i.test(String(message))
        )
      ).toEqual([]);
      error.mockRestore();
    });

    it("works with no hint at all, as before", () => {
      show(
        klass,
        hinted.map(({ card: _card, ...column }) => column)
      );

      expect(text(".data-card__title")).toBe("אמנות");
      expect(document.querySelector(".data-card__body")).toBeNull();
      expect(document.querySelectorAll("dt")).toHaveLength(6);
    });
  });
});
