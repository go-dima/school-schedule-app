import React from "react";
import "./FilterField.css";

interface FilterLabelProps {
  label: string;
  className?: string;
}

// A filter's label: the text and its colon, the one place that adds it.
// FilterField uses it beside its control; the mobile filters sheet, above one.
export const FilterLabel: React.FC<FilterLabelProps> = ({
  label,
  className,
}) => <span className={className}>{label}:</span>;

interface FilterFieldProps {
  label: string;
  /**
   * The compact bar (mobile mode) hides this label: the control names itself
   * (e.g. the search's placeholder) and the bar has no room for both. Only
   * for a control with an aria-label; any other field keeps its label on the
   * bar. The sheet and the desktop bar always show it.
   */
  compactHidesLabel?: boolean;
  children: React.ReactNode;
}

// Shared "label to the right of its control" pairing used across FiltersBar
// consumers (Schedule, User Management) so individual filters share one
// consistent look instead of each re-wrapping a Space by hand. Its own classes
// (not antd's) are what the bar's and the sheet's CSS hang on: the control sits
// in `filter-field__control`, which a compact bar lets grow.
// RTL: the first child renders rightmost, so the label comes first.
export const FilterField: React.FC<FilterFieldProps> = ({
  label,
  compactHidesLabel,
  children,
}) => (
  <div className="filter-field">
    <FilterLabel
      label={label}
      className={
        compactHidesLabel
          ? "filter-field__label filter-field__label--compact-hidden"
          : "filter-field__label"
      }
    />
    <div className="filter-field__control">{children}</div>
  </div>
);
