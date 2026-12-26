import React from "react";

/** Where a filter or action lives in mobile mode: on the bar, or in the sheet. */
export type FilterPlaceName = "page" | "sheet";

export interface FilterPlaceProps {
  /** `page`: stays on the bar. `sheet`: goes in the filters sheet. */
  on: FilterPlaceName;
  /**
   * Shown above the control inside the sheet, for a control that has no label
   * of its own. A `FilterField` or `FilterSelect` already carries one.
   */
  label?: string;
  /**
   * The filter is in force (set to something other than "all"). The bar counts
   * the active ones in the sheet for its "סינון (n)" button; a filter on the
   * page is visible, so it is not counted.
   */
  active?: boolean;
  children: React.ReactNode;
}

/**
 * Marks one `FiltersBar` child (or action) as an exception to its default
 * place: a filter defaults to the sheet, an action to the bar. It renders its
 * child unchanged, so desktop output is the same with or without it, and
 * callers never read the mode (ADR 0007). The bar reads the marker on direct
 * children only (through fragments and arrays): a marker inside a custom
 * component is not seen, and that child takes the default place.
 */
export const FilterPlace: React.FC<FilterPlaceProps> = ({ children }) => (
  <>{children}</>
);
