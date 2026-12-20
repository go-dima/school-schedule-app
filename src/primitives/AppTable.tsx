import React from "react";
import { Table } from "antd";
import type { TableProps } from "antd";
import { useTranslation } from "react-i18next";
import "./AppTable.css";

export interface AppTablePagination {
  pageSize: number;
  /** What the rows are, already translated: "שיעורים", "משתמשים". */
  noun: string;
  /** All the rows before filtering. When the shown total differs, the
   *  pager adds it in brackets. */
  unfilteredTotal?: number;
}

export interface AppTableProps<T extends object>
  extends Omit<TableProps<T>, "pagination" | "onRow"> {
  pagination: AppTablePagination | false;
  /** Makes each row open something: click, or Enter/Space on the focused
   *  row (every row is a tab stop). */
  onRowClick?: (record: T) => void;
  /** "card": the look inside a PageCard (bold header line, rows aligned to
   *  the top, blue hover, smaller text in a narrow content area). */
  variant?: "plain" | "card";
}

/**
 * The app's data table: an antd Table, small by default, with the app's
 * pager (size changer, quick jumper, "1-20 מתוך 45 שיעורים"), an optional
 * clickable row and the card variant. `className` is added to its own
 * classes; every other Table prop passes through.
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
  const classes = ["app-table"];
  if (variant === "card") classes.push("app-table--card");
  if (className) classes.push(className);

  return (
    <Table<T>
      {...props}
      size={size}
      className={classes.join(" ")}
      pagination={
        pagination && {
          pageSize: pagination.pageSize,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) => {
            const values = {
              start: range[0],
              end: range[1],
              total,
              noun: pagination.noun,
            };
            const { unfilteredTotal } = pagination;
            return unfilteredTotal === undefined || unfilteredTotal === total
              ? t("common.table.pagination", values)
              : t("common.table.paginationFiltered", {
                  ...values,
                  unfilteredTotal,
                });
          },
        }
      }
      onRow={
        onRowClick &&
        (record => ({
          className: "app-table__row--clickable",
          tabIndex: 0,
          onClick: (event: React.MouseEvent<HTMLElement>) => {
            // A click on a control inside the row is the control's own.
            const control = (event.target as HTMLElement).closest(
              "button, a, input, select, textarea, [role='button']"
            );
            if (control && event.currentTarget.contains(control)) return;
            onRowClick(record);
          },
          onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
            // Only the row itself: Enter on a button inside it is the
            // button's own.
            if (event.target !== event.currentTarget) return;
            // A held key or a shortcut with a modifier does not open it.
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey)
              return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onRowClick(record);
            }
          },
        }))
      }
    />
  );
}
