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
  children: React.ReactNode;
}

// Shared "label to the right of its control" pairing used across FiltersBar
// consumers (Schedule, User Management) so individual filters share one
// consistent look instead of each re-wrapping <Space size="small"> by hand.
// RTL: the first child renders rightmost, so the label comes first.
export const FilterField: React.FC<FilterFieldProps> = ({
  label,
  children,
}) => (
  <Space size="small">
    <FilterLabel label={label} className="filter-field__label" />
    {children}
  </Space>
);
