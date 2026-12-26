import React from "react";
import { Card } from "antd";
import type { CardProps } from "antd";
import "./DataCard.css";

export interface DataCardRow {
  key: string;
  /** Left out (no `dt`) when there is none. */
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

/**
 * The app's data card: a title row (the title, and actions in the corner),
 * then a label and value per row. One look for a record shown as a card.
 * It knows no mode, no data and no table: `AppTable` fills it in mobile
 * mode. `className` is added to its own; the rest of the antd Card props
 * (`onClick`, `onKeyDown`, `tabIndex`, ...) reach the card's root.
 */
export const DataCard: React.FC<DataCardProps> = ({
  title,
  actions,
  rows,
  className,
  ...props
}) => (
  <Card
    {...props}
    size="small"
    className={className ? `data-card ${className}` : "data-card"}
    title={<span className="data-card__title">{title}</span>}
    extra={actions && <div className="data-card__actions">{actions}</div>}>
    {rows.length > 0 && (
      <dl className="data-card__rows">
        {rows.map(row => (
          <div key={row.key} className="data-card__row">
            {row.label != null && (
              <dt className="data-card__label">{row.label}</dt>
            )}
            <dd className="data-card__value">{row.value}</dd>
          </div>
        ))}
      </dl>
    )}
  </Card>
);
