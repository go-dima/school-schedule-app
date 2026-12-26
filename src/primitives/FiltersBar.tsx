import React, { useState } from "react";
import { Space } from "antd";
import { AppButton } from "./AppButton";
import { RefreshButton } from "./RefreshButton";
import { splitByPlace } from "./splitByPlace";
import type { PlacedItem } from "./splitByPlace";
import { FiltersSheet, FiltersSheetButton } from "./FiltersSheet";
import { usePrimitivesMode } from "./PrimitivesModeContext";
import "./FiltersBar.css";

interface FiltersBarProps {
  /**
   * Filter controls, on the right side of the row (it wraps). Listed right
   * to left: the first child is rightmost.
   */
  children: React.ReactNode;
  /**
   * Non-filter actions (add, scope, print, ...), on the left side. Listed
   * right to left after the built-in refresh, which is rightmost.
   */
  actions?: React.ReactNode;
  /**
   * "boxed" (default, gradient card) for the admin table pages: Students,
   * Class Management, User Management. "flat" for Schedule, which sits
   * under its tab bar.
   */
  variant?: "boxed" | "flat";
  /**
   * When true, renders a built-in refresh button first in the actions
   * group, which makes it the rightmost action. In mobile mode with the
   * filters sheet it is an icon-only button after the "סינון" button instead.
   */
  canRefresh?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Defaults to the shared "רענן" translation. */
  refreshLabel?: string;
  /**
   * Locks the whole bar (filters and actions alike) against interaction --
   * for a data refetch in flight, where every control reads stale state
   * until it resolves. Individual controls can still carry their own
   * `disabled` for narrower, state-driven cases; this is the blanket one.
   */
  disabled?: boolean;
  /**
   * Clears every filter, the visible ones too. Mobile mode: the sheet gets a
   * "נקה" button for it.
   */
  onClearAll?: () => void;
  /**
   * Desktop only: with `onClearAll`, ends the filters with a clear button of
   * this text, as Class Management always had. Mobile has the sheet's own.
   */
  clearLabel?: string;
  /**
   * Mobile mode only. By default the bar keeps the filters marked
   * `<FilterPlace on="page">` and the actions, and moves every other filter
   * (and any action marked `on="sheet"`) into a sheet behind a "סינון" button.
   * `false` keeps the whole bar on the page, as on desktop.
   */
  sheetOnMobile?: boolean;
}

// The one filters/actions bar every list page uses (Schedule, Students,
// Class Management, User Management). Layout and spacing live in
// FiltersBar.css only; pages pass controls, never a style.
// Both groups follow the app's RTL: the first child is rightmost, and a
// wrapping filters group keeps its first (rightmost) filters on line 1.
// Right to left: children in order | refresh, then actions in order. On a
// phone (sheet): page filters, "סינון", refresh icon | the actions, one row.
// Keyboard Tab order follows the DOM, so it also runs right to left.
// In mobile mode the filters marked for the sheet move into it (see
// FilterPlace); callers never read the mode. The button's "(n)" counts the
// sheet filters that say `<FilterPlace active>`: the bar knows where each
// filter is, the page only whether it is set.
export const FiltersBar: React.FC<FiltersBarProps> = props => {
  const mode = usePrimitivesMode();
  if (mode === "mobile" && props.sheetOnMobile !== false) {
    const filters = splitByPlace(props.children, "sheet");
    const actions = splitByPlace(props.actions, "page");
    // Two splits number their keys from 0: tell them apart.
    const inSheet = [
      ...filters.sheet,
      ...actions.sheet.map(item => ({ ...item, key: `action-${item.key}` })),
    ];
    if (inSheet.length > 0) {
      return (
        <MobileFiltersBar
          {...props}
          page={{ filters: filters.page, actions: actions.page }}
          inSheet={inSheet}
        />
      );
    }
  }
  return <DesktopFiltersBar {...props} />;
};

// The groups are the bar's own elements with its own classes
// (`filters-bar__filters`, `filters-actions`), so no rule hangs on antd's
// markup. Desktop keeps antd's Space for them, so its spacing is as it was.
function DesktopFiltersBar({
  children,
  actions,
  variant,
  canRefresh,
  onRefresh,
  refreshing,
  refreshLabel,
  disabled = false,
  onClearAll,
  clearLabel,
}: FiltersBarProps) {
  return (
    <BarShell
      variant={variant}
      disabled={disabled}
      filters={
        <Space wrap className="filters-bar__filters">
          {children}
          {onClearAll && clearLabel && (
            <AppButton onClick={onClearAll}>{clearLabel}</AppButton>
          )}
        </Space>
      }
      actions={
        (actions || canRefresh) && (
          <Space className="filters-actions">
            {canRefresh && (
              <RefreshButton
                onRefresh={onRefresh}
                refreshing={refreshing}
                disabled={disabled}
                label={refreshLabel}
              />
            )}
            {actions}
          </Space>
        )
      }
    />
  );
}

interface MobileFiltersBarProps extends FiltersBarProps {
  page: { filters: PlacedItem[]; actions: PlacedItem[] };
  inSheet: PlacedItem[];
}

// The mobile bar: the page filters, then the "סינון" button and the refresh
// icon (on screen, to their left) on one row; the actions (Add) on a row of
// their own; the rest is in the sheet. Refresh is not an action here: it is
// secondary, so it is an icon next to the filters button. The groups are
// plain flex wrappers with the bar's classes (`filters-bar__item` around each
// control, `filters-bar__tail` for the button and the icon), which are what
// the mobile CSS hangs on.
function MobileFiltersBar({
  page,
  inSheet,
  variant,
  onClearAll,
  canRefresh,
  onRefresh,
  refreshing,
  refreshLabel,
  disabled = false,
}: MobileFiltersBarProps) {
  const [open, setOpen] = useState(false);
  const items = (list: PlacedItem[]) =>
    list.map(item => (
      <div key={item.key} className="filters-bar__item">
        {item.node}
      </div>
    ));
  return (
    <BarShell
      variant={variant}
      disabled={disabled}
      className="filters-section--mobile"
      filters={
        <div className="filters-bar__filters">
          {items(page.filters)}
          <div className="filters-bar__tail">
            <FiltersSheetButton
              activeCount={inSheet.filter(item => item.active).length}
              open={open}
              disabled={disabled}
              onClick={() => setOpen(true)}
            />
            {canRefresh && (
              <RefreshButton
                iconOnly
                onRefresh={onRefresh}
                refreshing={refreshing}
                disabled={disabled}
                label={refreshLabel}
              />
            )}
          </div>
        </div>
      }
      actions={
        page.actions.length > 0 && (
          <div className="filters-actions">{items(page.actions)}</div>
        )
      }
      after={
        <FiltersSheet
          open={open}
          onClose={() => setOpen(false)}
          items={inSheet}
          onClearAll={onClearAll}
          disabled={disabled}
        />
      }
    />
  );
}

interface BarShellProps {
  variant?: "boxed" | "flat";
  disabled: boolean;
  className?: string;
  /** The filters group element. */
  filters: React.ReactNode;
  /** The actions group element, or nothing when the bar has none. */
  actions?: React.ReactNode;
  /** Rendered after the row (a portal, so it takes no room). */
  after?: React.ReactNode;
}

// The shared shell: the fieldset, then the row of the filters group and the
// actions group.
function BarShell({
  variant = "boxed",
  disabled,
  className,
  filters,
  actions,
  after,
}: BarShellProps) {
  return (
    <fieldset
      className={`filters-section filters-section--${variant}${
        disabled ? " filters-section--disabled" : ""
      }${className ? ` ${className}` : ""}`}
      disabled={disabled}
      aria-disabled={disabled}>
      <div
        className={`filters-row${actions ? "" : " filters-row--filters-only"}`}>
        {filters}
        {actions}
      </div>
      {after}
    </fieldset>
  );
}
