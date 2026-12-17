import React from "react";
import { Space } from "antd";
import "./FilterField.css";

interface FilterFieldProps {
  label: string;
  children: React.ReactNode;
}

// Shared "control, then trailing label" pairing used across FiltersBar
// consumers (Schedule, User Management) so individual filters share one
// consistent look instead of each re-wrapping <Space size="small"> by hand.
// The pair is pinned ltr in FilterField.css, so the label renders rightmost.
export const FilterField: React.FC<FilterFieldProps> = ({
  label,
  children,
}) => (
  <Space size="small" className="filter-field">
    {children}
    <span>{label}:</span>
  </Space>
);
