import type { Key, ReactNode } from "react";
import type { TableColumnType, TableProps } from "antd";
import type { DataCardRow } from "./DataCard";
import { isEmpty } from "./isEmpty";

// What AppTable's mobile cards show, as pure functions: which column goes in
// which slot, in what order, and what its value is. No React tree and no antd
// at run time (the antd import is a type), so it is tested on its own.

/** The `key` of the actions column: in mobile mode it goes in the card's
 *  corner. Every actions column in the app already uses it. */
export const ACTIONS_COLUMN_KEY = "actions";

/** Where a column goes in a mobile card (the desktop table ignores it):
 *  `title` the card's title (the first column with no hint, when none says
 *  so), `subtitle` next to the title, `meta` in the line under it, `line` a
 *  bare row (no label) before the labelled ones, `aside` on the far side, one
 *  above the other. A column with no hint is a labelled row. */
export type CardSlot = "title" | "subtitle" | "meta" | "line" | "aside";

export type CardColumn<T> = TableColumnType<T> & {
  card?: CardSlot;
  /** Where the column goes among the others of its slot (ascending; default
   *  0; equal numbers keep the table's order), when the card's order is not
   *  the table's. */
  cardOrder?: number;
};

/** The columns of a card, by slot, each in column order. */
export interface CardPlan<T> {
  title?: CardColumn<T>;
  subtitle: CardColumn<T>[];
  meta: CardColumn<T>[];
  aside: CardColumn<T>[];
  /** Bare rows, no label. */
  lines: CardColumn<T>[];
  /** Rows with the column title as the label. */
  labelled: CardColumn<T>[];
  actions?: CardColumn<T>;
}

// A column with no key is keyed by its dataIndex, else by its position among
// the card's columns, so every row and subtitle value has a key of its own.
const keyed = <T>(column: CardColumn<T>, position: number): CardColumn<T> =>
  column.key !== undefined
    ? column
    : {
        ...column,
        key:
          column.dataIndex !== undefined
            ? String(column.dataIndex)
            : String(position),
      };

export function planCard<T>(columns: CardColumn<T>[]): CardPlan<T> {
  const cardColumns = columns
    .filter(c => c.key !== ACTIONS_COLUMN_KEY)
    .map(keyed);
  // Array.prototype.sort is stable: equal cardOrder keeps the table's order.
  const inSlot = (slot: CardSlot) =>
    cardColumns
      .filter(c => c.card === slot)
      .sort((a, b) => (a.cardOrder ?? 0) - (b.cardOrder ?? 0));
  // The first column that says `title`, else the first with no hint.
  const title =
    cardColumns.find(c => c.card === "title") ?? cardColumns.find(c => !c.card);
  return {
    title,
    subtitle: inSlot("subtitle"),
    meta: inSlot("meta"),
    aside: inSlot("aside"),
    lines: inSlot("line"),
    // A second `title` is a row too, not lost.
    labelled: cardColumns.filter(
      c => c !== title && (!c.card || c.card === "title")
    ),
    actions: columns.find(c => c.key === ACTIONS_COLUMN_KEY),
  };
}

/** The cell's value, as rc-table computes it: the `dataIndex` path (the
 *  record itself without one), through the column's `render`. */
export function cellValue<T extends object>(
  column: TableColumnType<T>,
  record: T,
  index: number
): ReactNode {
  const { dataIndex, render } = column;
  const path =
    dataIndex === undefined
      ? []
      : Array.isArray(dataIndex)
        ? dataIndex
        : [dataIndex];
  const value = path.reduce<unknown>(
    (object, key) =>
      (object as Record<PropertyKey, unknown> | null)?.[key as PropertyKey],
    record
  );
  if (render) return render(value, record, index) as ReactNode;
  return typeof value === "string" || typeof value === "number"
    ? value
    : undefined;
}

/** A value with the key of the column it came from (a list of them needs
 *  stable keys). */
export interface CardValue {
  key: string;
  value: ReactNode;
}

export interface CardContent {
  title?: ReactNode;
  subtitle: CardValue[];
  meta: ReactNode[];
  aside: ReactNode[];
  actions?: ReactNode;
  rows: DataCardRow[];
}

/** What one record's card shows. A slot value that is empty is left out. */
export function cardContent<T extends object>(
  plan: CardPlan<T>,
  record: T,
  index: number
): CardContent {
  const valueOf = (column: CardColumn<T>) => cellValue(column, record, index);
  const valuesOf = (columns: CardColumn<T>[]) =>
    columns.map(valueOf).filter(value => !isEmpty(value));
  const rowOf = (column: CardColumn<T>, labelled: boolean): DataCardRow[] => {
    const value = valueOf(column);
    if (isEmpty(value)) return [];
    const { title } = column;
    return [
      {
        key: String(column.key),
        label:
          labelled && (typeof title === "string" || typeof title === "number")
            ? title
            : undefined,
        value,
      },
    ];
  };
  const subtitle = plan.subtitle.flatMap(column => {
    const value = valueOf(column);
    return isEmpty(value) ? [] : [{ key: String(column.key), value }];
  });
  return {
    title: plan.title && valueOf(plan.title),
    subtitle,
    meta: valuesOf(plan.meta),
    aside: valuesOf(plan.aside),
    actions: plan.actions && valueOf(plan.actions),
    rows: [
      ...plan.lines.flatMap(column => rowOf(column, false)),
      ...plan.labelled.flatMap(column => rowOf(column, true)),
    ],
  };
}

/** The antd table's `rowKey`, as a key for one record. */
export function rowKeyOf<T extends object>(
  rowKey: TableProps<T>["rowKey"],
  record: T,
  index: number
): Key {
  if (typeof rowKey === "function") return rowKey(record);
  const key = (record as Record<PropertyKey, unknown>)[
    (rowKey ?? "key") as PropertyKey
  ];
  return typeof key === "string" || typeof key === "number" ? key : index;
}
