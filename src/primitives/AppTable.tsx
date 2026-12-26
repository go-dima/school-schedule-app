import React from "react";
import { Empty, Table } from "antd";
import type { TableProps } from "antd";
import type { ColumnGroupType, ColumnType } from "antd/es/table";
import { useTranslation } from "react-i18next";
import { DataCard } from "./DataCard";
import type { DataCardRow } from "./DataCard";
import { usePrimitivesMode } from "./PrimitivesModeContext";
import { rowProps } from "./rowProps";
import "./AppTable.css";

/** The `key` of the actions column: in mobile mode it goes in the card's
 *  corner. Every actions column in the app already uses it. */
export const ACTIONS_COLUMN_KEY = "actions";

export interface AppTablePagination {
  pageSize: number;
  /** What the rows are, already translated: "שיעורים", "משתמשים". */
  noun: string;
  /** All the rows before filtering. When the shown total differs, the
   *  pager adds it in brackets. */
  unfilteredTotal?: number;
}

/** Where a column goes in a mobile card (the desktop table ignores it):
 *  `subtitle` next to the title, `meta` in the line under it, `line` a bare
 *  row (no label) before the labelled ones, `aside` on the far side, one above
 *  the other. A column with no hint is a labelled row (the first is the
 *  title). */
export type CardSlot = "subtitle" | "meta" | "line" | "aside";

export type AppTableColumn<T> = ColumnType<T> & {
  card?: CardSlot;
  /** Where the column goes among the others of its slot (ascending; default
   *  0; equal numbers keep the table's order), when the card's order is not
   *  the table's. */
  cardOrder?: number;
};
export type AppTableColumns<T> = (AppTableColumn<T> | ColumnGroupType<T>)[];

export interface AppTableProps<T extends object>
  extends Omit<TableProps<T>, "pagination" | "onRow" | "columns"> {
  columns?: AppTableColumns<T>;
  pagination: AppTablePagination | false;
  /** Makes each row open something: click, or Enter/Space on the focused
   *  row (every row is a tab stop). */
  onRowClick?: (record: T) => void;
  /** "card": the look inside a PageCard (bold header line, rows aligned to
   *  the top, blue hover, smaller text in a narrow content area). Ignored
   *  in mobile mode. */
  variant?: "plain" | "card";
}

const isEmpty = (value: React.ReactNode) =>
  value === null || value === undefined || value === false || value === "";

/** The cell's value, as rc-table computes it: the `dataIndex` path (the
 *  record itself without one), through the column's `render`. */
function cellValue<T extends object>(
  column: ColumnType<T>,
  record: T,
  index: number
): React.ReactNode {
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
  if (render) return render(value, record, index) as React.ReactNode;
  return typeof value === "string" || typeof value === "number"
    ? value
    : undefined;
}

/**
 * The app's data table: an antd Table, small by default, with the app's
 * pager (size changer, quick jumper, "1-20 מתוך 45 שיעורים"), an optional
 * clickable row and the card variant. `className` is added to its own
 * classes; every other Table prop passes through.
 *
 * In mobile mode (ADR 0007) the same Table, with the same columns, sorting,
 * pager and loading state, shows its rows as `DataCard`s in a grid whose
 * column count follows its container (1, 2, 3). The column with
 * `key: ACTIONS_COLUMN_KEY` is the card's corner, the first column without a
 * `card` hint its title, the hinted ones (`CardSlot`) its subtitle, meta,
 * bare lines and aside, every other column a label (the column title, when it
 * is text) and a value (the column's `render`); a value that is empty is left
 * out. The hint never changes the desktop table. `scroll`,
 * `variant` and the header are not used, and there is no sort control: the
 * cards keep the default order. Grouped columns (`children`) and
 * `rowSelection` are not supported in the cards; no caller uses them. Callers
 * do not change.
 */
export function AppTable<T extends object>({
  pagination,
  onRowClick,
  variant = "plain",
  size = "small",
  className,
  ...props
}: AppTableProps<T>) {
  const { t } = useTranslation();
  const mode = usePrimitivesMode();
  const mobile = mode === "mobile";
  const classes = ["app-table"];
  if (variant === "card" && !mobile) classes.push("app-table--card");
  if (className) classes.push(className);

  const pager = pagination && {
    pageSize: pagination.pageSize,
    showSizeChanger: true,
    showQuickJumper: !mobile,
    showLessItems: mobile,
    showTotal: (total: number, range: [number, number]) => {
      const values = {
        start: range[0],
        end: range[1],
        total,
        noun: pagination.noun,
      };
      const { unfilteredTotal } = pagination;
      return unfilteredTotal === undefined || unfilteredTotal === total
        ? t("common.table.pagination", values)
        : t("common.table.paginationFiltered", { ...values, unfilteredTotal });
    },
  };

  if (!mobile) {
    return (
      <Table<T>
        {...props}
        size={size}
        className={classes.join(" ")}
        pagination={pager}
        onRow={onRowClick && (record => rowProps(onRowClick, record))}
      />
    );
  }

  const { columns = [], rowKey, locale, ...rest } = props;
  // `rest` is a copy: the cards do not scroll.
  delete rest.scroll;
  const emptyText =
    typeof locale?.emptyText === "function"
      ? locale.emptyText()
      : locale?.emptyText;
  const leaves = columns as AppTableColumn<T>[];
  const cardColumns = leaves.filter(
    column => column.key !== ACTIONS_COLUMN_KEY
  );
  const titleColumn = cardColumns.find(column => !column.card);
  // Array.prototype.sort is stable: equal cardOrder keeps the table's order.
  const inSlot = (slot: CardSlot) =>
    cardColumns
      .filter(column => column.card === slot)
      .sort((a, b) => (a.cardOrder ?? 0) - (b.cardOrder ?? 0));
  const actionsColumn = leaves.find(
    column => column.key === ACTIONS_COLUMN_KEY
  );

  const keyOf = (record: T, index: number): React.Key => {
    if (typeof rowKey === "function") return rowKey(record);
    const key = (record as Record<PropertyKey, unknown>)[
      (rowKey ?? "key") as PropertyKey
    ];
    return typeof key === "string" || typeof key === "number" ? key : index;
  };

  const cardOf = (record: T, index: number) => {
    const valuesOf = (columns: AppTableColumn<T>[]) =>
      columns
        .map(column => cellValue(column, record, index))
        .filter(value => !isEmpty(value));
    const rowOf = (
      column: AppTableColumn<T>,
      label: boolean,
      position: number
    ): DataCardRow | undefined => {
      const value = cellValue(column, record, index);
      if (isEmpty(value)) return undefined;
      const { title } = column;
      return {
        key: String(column.key ?? column.dataIndex ?? position),
        label:
          label && (typeof title === "string" || typeof title === "number")
            ? title
            : undefined,
        value,
      };
    };
    const rows = [
      ...cardColumns.flatMap((column, position) =>
        column.card === "line" ? [rowOf(column, false, position)] : []
      ),
      ...cardColumns.flatMap((column, position) =>
        !column.card && column !== titleColumn
          ? [rowOf(column, true, position)]
          : []
      ),
    ].filter((row): row is DataCardRow => row !== undefined);
    const subtitle = valuesOf(inSlot("subtitle"));
    return (
      <DataCard
        key={keyOf(record, index)}
        role="listitem"
        {...(onRowClick && rowProps(onRowClick, record))}
        title={titleColumn && cellValue(titleColumn, record, index)}
        subtitle={
          subtitle.length > 0
            ? subtitle.map((value, i) => (
                <React.Fragment key={i}>
                  {i > 0 && " "}
                  {value}
                </React.Fragment>
              ))
            : undefined
        }
        meta={valuesOf(inSlot("meta"))}
        aside={valuesOf(inSlot("aside"))}
        actions={actionsColumn && cellValue(actionsColumn, record, index)}
        rows={rows}
      />
    );
  };

  return (
    <div className="app-table-cards">
      <Table<T>
        {...rest}
        size={size}
        className={classes.join(" ")}
        pagination={pager}
        showHeader={false}
        // rc-table calls `components.body` as a function only for a sticky
        // or scrolling table (the spike, ADR 0007), and then hands it antd's
        // already sorted and paged rows. No header or scroll bar is
        // rendered for it.
        sticky
        // That branch warns in dev when a column has no numeric width. No
        // width is used for cards.
        columns={leaves.map(
          ({ card: _card, cardOrder: _order, ...column }) => ({
            ...column,
            width: 0,
          })
        )}
        rowKey={rowKey}
        components={{
          body: (data: readonly T[]) =>
            data.length === 0 ? (
              <div className="app-table-cards__empty">
                {emptyText ?? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
              </div>
            ) : (
              <div className="app-table-cards__grid" role="list">
                {data.map(cardOf)}
              </div>
            ),
        }}
      />
    </div>
  );
}
