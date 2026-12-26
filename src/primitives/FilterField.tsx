import React from "react";
import { Space } from "antd";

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
   * The mobile bar hides this label (it is the control's own name, e.g. the
   * search's placeholder, and the bar has no room for both). Only for a
   * control that names itself with an aria-label; any other field keeps its
   * label on the bar. The sheet and desktop always show it.
   */
  labelHiddenOnPhone?: boolean;
  children: React.ReactNode;
}

// Shared "label to the right of its control" pairing used across FiltersBar
// consumers (Schedule, User Management) so individual filters share one
// consistent look instead of each re-wrapping <Space size="small"> by hand.
// RTL: the first child renders rightmost, so the label comes first.
export const FilterField: React.FC<FilterFieldProps> = ({
  label,
  labelHiddenOnPhone,
  children,
}) => (
  <Space size="small">
    <FilterLabel
      label={label}
      className={
        labelHiddenOnPhone
          ? "filter-field__label filter-field__label--phone-hidden"
          : "filter-field__label"
      }
    />
    {children}
  </Space>
);
