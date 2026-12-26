import React, { useState } from "react";
import { Space } from "antd";
import { ActionButton } from "./ActionButton";
import { AppButton } from "./AppButton";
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
   * Mobile mode (ADR 0007): the number of filters in force inside the sheet,
   * shown on the button as "סינון (n)". The filters on the bar are visible
   * and not counted. The page counts, since only it knows what "in force"
   * means for each filter.
   */
  activeCount?: number;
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
// FilterPlace); callers never read the mode.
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
  const { children, actions, onClearAll, clearLabel } = props;
  return (
    <Bar
      {...props}
      filters={
        <>
          {children}
          {onClearAll && clearLabel && (
            <AppButton onClick={onClearAll}>{clearLabel}</AppButton>
          )}
        </>
      }
      actions={actions}
    />
  );
};

interface MobileFiltersBarProps extends FiltersBarProps {
  page: { filters: PlacedItem[]; actions: PlacedItem[] };
  inSheet: PlacedItem[];
}

// The mobile bar: the page filters, then the "סינון" button and the refresh
// icon (on screen, to their left) on one row; the actions (Add) on a row of
// their own; the rest is in the sheet. Refresh is not an action here: it is
// secondary, so it is an icon next to the filters button.
function MobileFiltersBar(props: MobileFiltersBarProps) {
  const {
    page,
    inSheet,
    activeCount,
    onClearAll,
    canRefresh,
    onRefresh,
    refreshing,
    refreshLabel,
    disabled = false,
  } = props;
  const [open, setOpen] = useState(false);
  const nodes = (items: PlacedItem[]) =>
    items.map(item => (
      <React.Fragment key={item.key}>{item.node}</React.Fragment>
    ));
  return (
    <Bar
      {...props}
      className="filters-section--mobile"
      canRefresh={false}
      filters={
        <>
          {nodes(page.filters)}
          <div className="filters-bar__tail">
            <FiltersSheetButton
              activeCount={activeCount}
              open={open}
              disabled={disabled}
              onClick={() => setOpen(true)}
            />
            {canRefresh && (
              <ActionButton
                action="refresh"
                iconOnly
                onClick={onRefresh}
                disabled={disabled}
                loading={refreshing}>
                {refreshLabel}
              </ActionButton>
            )}
          </div>
        </>
      }
      actions={page.actions.length > 0 ? nodes(page.actions) : undefined}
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

interface BarProps extends FiltersBarProps {
  /** The filters group content. */
  filters: React.ReactNode;
  /** The actions group content, after the built-in refresh. */
  actions?: React.ReactNode;
  className?: string;
  /** Rendered after the row (a portal, so it takes no room). */
  after?: React.ReactNode;
}

// The shared layout: the filters group, then the actions group.
function Bar({
  filters,
  actions,
  className,
  after,
  variant = "boxed",
  canRefresh = false,
  onRefresh,
  refreshing,
  refreshLabel,
  disabled = false,
}: BarProps) {
  return (
    <fieldset
      className={`filters-section filters-section--${variant}${
        disabled ? " filters-section--disabled" : ""
      }${className ? ` ${className}` : ""}`}
      disabled={disabled}
      aria-disabled={disabled}>
      <div className="filters-row">
        <Space wrap>{filters}</Space>
        {(actions || canRefresh) && (
          <Space className="filters-actions">
            {canRefresh && (
              <ActionButton
                action="refresh"
                onClick={onRefresh}
                disabled={disabled}
                loading={refreshing}>
                {refreshLabel}
              </ActionButton>
            )}
            {actions}
          </Space>
        )}
      </div>
      {after}
    </fieldset>
  );
}
