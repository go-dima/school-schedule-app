import React, { useId } from "react";
import { Card } from "antd";
import type { CardProps } from "antd";
import "./DataCard.css";

export interface DataCardRow {
  key: string;
  /** A row with none is a bare value, outside the `dl` (a `dd` needs its
   *  `dt`), in its place in the order. */
  label?: React.ReactNode;
  value: React.ReactNode;
}

export interface DataCardProps
  extends Omit<CardProps, "title" | "extra" | "actions"> {
  title: React.ReactNode;
  /** In the title row's far corner (the reading start's opposite: the
   *  left in RTL). Buttons here are at least `--touch-target` tall. */
  actions?: React.ReactNode;
  /** A label and its value per row, in order. The caller leaves out a row
   *  that has nothing to show. */
  rows: DataCardRow[];
}

/** The rows as runs of labelled ones (each a `dl`) and bare values. */
function groupRows(rows: DataCardRow[]) {
  const groups: (DataCardRow[] | DataCardRow)[] = [];
  for (const row of rows) {
    const last = groups[groups.length - 1];
    if (row.label == null) groups.push(row);
    else if (Array.isArray(last)) last.push(row);
    else groups.push([row]);
  }
  return groups;
}

/**
 * The app's data card: a title row (the title, and actions in the corner),
 * then a label and value per row. One look for a record shown as a card.
 * It knows no mode, no data and no table: `AppTable` fills it in mobile
 * mode. The title names the card (`aria-labelledby`), so a clickable card is
 * announced with it. `className` is added to its own; the rest of the antd
 * Card props (`onClick`, `onKeyDown`, `tabIndex`, ...) reach the card's root.
 */
export const DataCard: React.FC<DataCardProps> = ({
  title,
  actions,
  rows,
  className,
  ...props
}) => {
  const titleId = useId();
  return (
    <Card
      aria-labelledby={titleId}
      {...props}
      size="small"
      className={className ? `data-card ${className}` : "data-card"}
      title={
        <span id={titleId} className="data-card__title">
          {title}
        </span>
      }
      extra={actions && <div className="data-card__actions">{actions}</div>}>
      {rows.length > 0 && (
        <div className="data-card__rows">
          {groupRows(rows).map(group =>
            Array.isArray(group) ? (
              <dl key={group[0].key} className="data-card__group">
                {group.map(row => (
                  <div key={row.key} className="data-card__row">
                    <dt className="data-card__label">{row.label}</dt>
                    <dd className="data-card__value">{row.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div key={group.key} className="data-card__value">
                {group.value}
              </div>
            )
          )}
        </div>
      )}
    </Card>
  );
};
