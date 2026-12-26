import { describe, expect, it } from "vitest";
import {
  ACTIONS_COLUMN_KEY,
  cardContent,
  cellValue,
  planCard,
  rowKeyOf,
} from "./cardsModel";
import type { CardColumn } from "./cardsModel";

interface Rec {
  id: string;
  title: string;
  teacher: string | null;
  grade: number;
  nested: { room: string };
}

const rec: Rec = {
  id: "r1",
  title: "מתמטיקה",
  teacher: "דנה",
  grade: 3,
  nested: { room: "12" },
};

const col = (
  key: string,
  extra: Partial<CardColumn<Rec>> = {}
): CardColumn<Rec> => ({ key, title: key, dataIndex: key as never, ...extra });

describe("cellValue", () => {
  it("reads a string or number through dataIndex", () => {
    expect(cellValue(col("title"), rec, 0)).toBe("מתמטיקה");
    expect(cellValue(col("grade"), rec, 0)).toBe(3);
  });

  it("reads a dataIndex path", () => {
    expect(
      cellValue({ key: "room", dataIndex: ["nested", "room"] }, rec, 0)
    ).toBe("12");
  });

  it("gives nothing for a value that is not text or a number, without a render", () => {
    expect(
      cellValue({ key: "n", dataIndex: "nested" as never }, rec, 0)
    ).toBeUndefined();
    expect(
      cellValue({ key: "missing", dataIndex: ["no", "path"] }, rec, 0)
    ).toBeUndefined();
  });

  it("passes the value, the record and the index to render, which wins", () => {
    const calls: unknown[][] = [];
    const value = cellValue(
      {
        key: "t",
        dataIndex: "teacher",
        render: (...args: unknown[]) => {
          calls.push(args);
          return "rendered";
        },
      },
      rec,
      4
    );

    expect(value).toBe("rendered");
    expect(calls).toEqual([["דנה", rec, 4]]);
  });

  it("gives render the record itself without a dataIndex", () => {
    expect(
      cellValue({ key: "x", render: (_v: unknown, r: Rec) => r.id }, rec, 0)
    ).toBe("r1");
  });
});

describe("planCard", () => {
  it("takes the first unhinted column as the title when none says so", () => {
    const plan = planCard([
      col("title"),
      col("teacher"),
      col("grade", { card: "meta" }),
    ]);

    expect(plan.title?.key).toBe("title");
    expect(plan.labelled.map(c => c.key)).toEqual(["teacher"]);
  });

  it("prefers a column that says card: title, wherever it is", () => {
    const plan = planCard([
      col("teacher"),
      col("title", { card: "title" }),
      col("grade"),
    ]);

    expect(plan.title?.key).toBe("title");
    expect(plan.labelled.map(c => c.key)).toEqual(["teacher", "grade"]);
  });

  it("uses the first when several say title; the others are labelled rows", () => {
    const plan = planCard([
      col("title", { card: "title" }),
      col("teacher", { card: "title" }),
    ]);

    expect(plan.title?.key).toBe("title");
    expect(plan.labelled.map(c => c.key)).toEqual(["teacher"]);
  });

  it("groups the slots, in column order, and takes the actions column out of all of them", () => {
    const plan = planCard([
      col("title"),
      col("teacher", { card: "subtitle" }),
      col("g", { card: "meta" }),
      col("h", { card: "meta" }),
      col("time", { card: "line" }),
      col("kind", { card: "aside" }),
      col("room"),
      col(ACTIONS_COLUMN_KEY),
    ]);

    expect(plan.subtitle.map(c => c.key)).toEqual(["teacher"]);
    expect(plan.meta.map(c => c.key)).toEqual(["g", "h"]);
    expect(plan.lines.map(c => c.key)).toEqual(["time"]);
    expect(plan.aside.map(c => c.key)).toEqual(["kind"]);
    expect(plan.labelled.map(c => c.key)).toEqual(["room"]);
    expect(plan.actions?.key).toBe(ACTIONS_COLUMN_KEY);
  });

  it("orders the columns of a slot by cardOrder, then by column order", () => {
    const plan = planCard([
      col("title"),
      col("a", { card: "aside", cardOrder: 1 }),
      col("b", { card: "aside" }),
      col("c", { card: "aside" }),
      col("d", { card: "aside", cardOrder: -1 }),
    ]);

    expect(plan.aside.map(c => c.key)).toEqual(["d", "b", "c", "a"]);
  });

  it("has no title when every column is hinted, and no actions without that column", () => {
    const plan = planCard([col("a", { card: "meta" })]);

    expect(plan.title).toBeUndefined();
    expect(plan.actions).toBeUndefined();
  });
});

describe("cardContent", () => {
  const columns = [
    col("title"),
    col("teacher", { card: "subtitle" }),
    col("grade", { card: "meta" }),
    col("id", { card: "aside" }),
    col("time", {
      card: "line",
      render: () => "ראשון 08:00",
    }),
    col("teacher2", { dataIndex: "teacher" as never }),
    col(ACTIONS_COLUMN_KEY, { render: () => "act" }),
  ];

  it("fills each slot from its columns", () => {
    const content = cardContent(planCard(columns), rec, 0);

    expect(content.title).toBe("מתמטיקה");
    expect(content.subtitle).toEqual([{ key: "teacher", value: "דנה" }]);
    expect(content.meta).toEqual([3]);
    expect(content.aside).toEqual(["r1"]);
    expect(content.actions).toBe("act");
  });

  it("puts the bare lines first, then the labelled rows with their column title", () => {
    const content = cardContent(planCard(columns), rec, 0);

    expect(content.rows).toEqual([
      { key: "time", label: undefined, value: "ראשון 08:00" },
      { key: "teacher2", label: "teacher2", value: "דנה" },
    ]);
  });

  it("leaves out a value that is empty, in every slot", () => {
    const content = cardContent(
      planCard(columns),
      { ...rec, teacher: null },
      0
    );

    expect(content.subtitle).toEqual([]);
    expect(content.rows.map(r => r.key)).toEqual(["time"]);
  });

  it("labels a row only with a column title that is text or a number", () => {
    const plan = planCard([
      col("title"),
      col("a", { title: 7 as never, render: () => "v" }),
      col("b", { title: (() => "x") as never, render: () => "v" }),
      col("c", { title: undefined, render: () => "v" }),
    ]);

    expect(cardContent(plan, rec, 0).rows.map(r => r.label)).toEqual([
      7,
      undefined,
      undefined,
    ]);
  });

  it("keys a column by its key, then its dataIndex, then its position", () => {
    const plan = planCard([
      col("title"),
      { dataIndex: "grade", card: "subtitle" },
      { card: "subtitle", render: () => "x" },
    ]);

    expect(cardContent(plan, rec, 0).subtitle.map(v => v.key)).toEqual([
      "grade",
      "2",
    ]);
  });
});

describe("rowKeyOf", () => {
  it("calls a function, reads a field, defaults to key, falls back to the index", () => {
    expect(rowKeyOf<Rec>(r => `x-${r.id}`, rec, 9)).toBe("x-r1");
    expect(rowKeyOf<Rec>("id", rec, 9)).toBe("r1");
    expect(rowKeyOf<Rec>("grade", rec, 9)).toBe(3);
    expect(rowKeyOf<Rec>("nested", rec, 9)).toBe(9);
    expect(rowKeyOf<Rec>(undefined, { ...rec, key: "k" } as Rec, 5)).toBe("k");
    expect(rowKeyOf<Rec>(undefined, rec, 5)).toBe(5);
  });
});
