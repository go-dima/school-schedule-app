import { Table } from "antd";
import type { TableColumnGroupType, TableProps } from "antd";
import { useTranslation } from "react-i18next";
import { AppTableCards } from "./AppTableCards";
import type { CardColumn } from "./cardsModel";
import { usePrimitivesMode } from "./PrimitivesModeContext";
import { rowProps } from "./rowProps";
import "./AppTable.css";

export interface AppTablePagination {
  pageSize: number;
  /** What the rows are, already translated: "שיעורים", "משתמשים". */
  noun: string;
  /** All the rows before filtering. When the shown total differs, the
   *  pager adds it in brackets. */
  unfilteredTotal?: number;
}

export type AppTableColumn<T> = CardColumn<T>;
export type AppTableColumns<T> = (
  | AppTableColumn<T>
  | TableColumnGroupType<T>
)[];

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

/**
 * The app's data table: an antd Table, small by default, with the app's
 * pager (size changer, quick jumper, "1-20 מתוך 45 שיעורים"), an optional
 * clickable row and the card variant. `className` is added to its own
 * classes; every other Table prop passes through.
 *
 * In mobile mode (ADR 0007) the same Table, with the same columns, sorting,
 * pager and loading state, shows its rows as `DataCard`s in a grid whose
 * column count follows its container (1, 2, 3). The column with
 * `key: ACTIONS_COLUMN_KEY` is the card's corner, the column with
 * `card: "title"` its title (the first column without a `card` hint, when none
 * says so), the hinted ones (`CardSlot`) its subtitle, meta, bare lines and
 * aside, every other column a label (the column title, when it is text) and a
 * value (the column's `render`); a value that is empty is left out. What goes
 * where is `cardsModel`; the grid is `AppTableCards`. The hint never changes the desktop table. `scroll`,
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

  const { columns = [], scroll: _scroll, ...rest } = props;
  return (
    <AppTableCards<T>
      {...rest}
      columns={columns as AppTableColumn<T>[]}
      size={size}
      className={classes.join(" ")}
      pagination={pager}
      onRowClick={onRowClick}
    />
  );
}
