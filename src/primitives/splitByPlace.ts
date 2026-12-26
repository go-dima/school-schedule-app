import React from "react";
import { FilterPlace } from "./FilterPlace";
import type { FilterPlaceName, FilterPlaceProps } from "./FilterPlace";

export interface PlacedItem {
  key: string;
  node: React.ReactNode;
  label?: string;
  /** From `FilterPlace active`: the filter is in force. */
  active: boolean;
}

/**
 * Splits `FiltersBar` children into the two places, keeping their order.
 * Fragments and arrays are flattened; false, null and undefined are skipped.
 * An unmarked node takes `defaultPlace`.
 */
export function splitByPlace(
  nodes: React.ReactNode,
  defaultPlace: FilterPlaceName
): Record<FilterPlaceName, PlacedItem[]> {
  const result: Record<FilterPlaceName, PlacedItem[]> = { page: [], sheet: [] };
  const walk = (list: React.ReactNode) => {
    React.Children.forEach(list, child => {
      if (child === null || child === undefined || typeof child === "boolean") {
        return;
      }
      if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
        if (child.type === React.Fragment) {
          walk(child.props.children);
          return;
        }
        if (child.type === FilterPlace) {
          const { on, label, active, children } =
            child.props as FilterPlaceProps;
          const place = result[on];
          place.push({
            key: `${on}-${place.length}`,
            node: children,
            label,
            active: active === true,
          });
          return;
        }
      }
      const place = result[defaultPlace];
      place.push({
        key: `${defaultPlace}-${place.length}`,
        node: child,
        active: false,
      });
    });
  };
  walk(nodes);
  return result;
}
