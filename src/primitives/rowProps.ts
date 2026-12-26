import type React from "react";

/**
 * What makes a record's row (a table row, or a card in mobile mode) open
 * something: a click, or Enter/Space on the focused row. One place, so the
 * table and the cards behave the same.
 */
export function rowProps<T>(onRowClick: (record: T) => void, record: T) {
  return {
    className: "app-table__row--clickable",
    tabIndex: 0,
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      // A click on a control inside the row is the control's own.
      const control = (event.target as HTMLElement).closest(
        "button, a, input, select, textarea, [role='button']"
      );
      if (control && event.currentTarget.contains(control)) return;
      onRowClick(record);
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      // Only the row itself: Enter on a button inside it is the button's own.
      if (event.target !== event.currentTarget) return;
      // A held key or a shortcut with a modifier does not open it.
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey)
        return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onRowClick(record);
      }
    },
  };
}
