import React from "react";
import { Empty, Table } from "antd";
import type { TableProps } from "antd";
import { cardContent, planCard, rowKeyOf } from "./cardsModel";
import type { CardColumn } from "./cardsModel";
import { DataCard } from "./DataCard";
import { rowProps } from "./rowProps";

export interface AppTableCardsProps<T extends object>
  extends Omit<TableProps<T>, "columns" | "onRow" | "scroll"> {
  columns: CardColumn<T>[];
  /** Opens a row from its card (click, Enter, Space). */
  onRowClick?: (record: T) => void;
}

/**
 * AppTable's rows as `DataCard`s in a grid, in mobile mode (ADR 0007). It is
 * the same antd Table underneath, so sorting, the pager and the loading state
 * are the table's; what goes in each card is `cardsModel`'s. `scroll` is not
 * used, and grouped columns and `rowSelection` are not supported.
 */
export function AppTableCards<T extends object>({
  columns,
  onRowClick,
  rowKey,
  locale,
  ...rest
}: AppTableCardsProps<T>) {
  const plan = planCard(columns);
  const emptyText =
    typeof locale?.emptyText === "function"
      ? locale.emptyText()
      : locale?.emptyText;

  const card = (record: T, index: number) => {
    const content = cardContent(plan, record, index);
    return (
      <DataCard
        key={rowKeyOf(rowKey, record, index)}
        role="listitem"
        {...(onRowClick && rowProps(onRowClick, record))}
        title={content.title}
        subtitle={
          content.subtitle.length > 0
            ? content.subtitle.map(({ key, value }, i) => (
                <React.Fragment key={key}>
                  {i > 0 && " "}
                  {value}
                </React.Fragment>
              ))
            : undefined
        }
        meta={content.meta}
        aside={content.aside}
        actions={content.actions}
        rows={content.rows}
      />
    );
  };

  return (
    <div className="app-table-cards">
      <Table<T>
        {...rest}
        {...tableAsCards(columns, data =>
          data.length === 0 ? (
            <div className="app-table-cards__empty">
              {emptyText ?? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
            </div>
          ) : (
            <div className="app-table-cards__grid" role="list">
              {data.map(card)}
            </div>
          )
        )}
        rowKey={rowKey}
      />
    </div>
  );
}

// The one place that bends antd's Table into a list of cards: its own sorting,
// paging and loading stay, and its body is ours.
function tableAsCards<T extends object>(
  columns: CardColumn<T>[],
  body: (data: readonly T[]) => React.ReactNode
): Partial<TableProps<T>> {
  return {
    showHeader: false,
    // rc-table calls `components.body` as a function only for a sticky or
    // scrolling table (the spike, ADR 0007), and then hands it antd's already
    // sorted and paged rows. No header or scroll bar is rendered for it.
    sticky: true,
    components: { body: body as never },
    // That branch warns in dev when a column has no numeric width. No width
    // is used for cards, and `card` and `cardOrder` are not antd column props.
    columns: columns.map(({ card: _card, cardOrder: _order, ...column }) => ({
      ...column,
      width: 0,
    })),
  };
}
