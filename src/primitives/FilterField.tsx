import React from "react";
import { Space } from "antd";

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
  <Space size="small" className="filter-field">
    <span>{label}:</span>
    {children}
  </Space>
);
