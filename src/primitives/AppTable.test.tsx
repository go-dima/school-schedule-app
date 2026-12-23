// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { AppTable } from "./AppTable";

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
});
