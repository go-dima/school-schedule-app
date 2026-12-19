import React from "react";
import { Button, Space } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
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
   * group, which makes it the rightmost action.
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
}

// The one filters/actions bar every list page uses (Schedule, Students,
// Class Management, User Management). Layout and spacing live in
// FiltersBar.css only; pages pass controls, never a style.
// Both groups follow the app's RTL: the first child is rightmost, and a
// wrapping filters group keeps its first (rightmost) filters on line 1.
// Right to left: children in order | refresh, then actions in order.
// Keyboard Tab order follows the DOM, so it also runs right to left.
export const FiltersBar: React.FC<FiltersBarProps> = ({
  children,
  actions,
  variant = "boxed",
  canRefresh = false,
  onRefresh,
  refreshing,
  refreshLabel,
  disabled = false,
}) => {
  const { t } = useTranslation();

  return (
    <fieldset
      className={`filters-section filters-section--${variant}${
        disabled ? " filters-section--disabled" : ""
      }`}
      disabled={disabled}
      aria-disabled={disabled}>
      <div className="filters-row">
        <Space wrap>{children}</Space>
        {(actions || canRefresh) && (
          <Space>
            {canRefresh && (
              <Button
                icon={<ReloadOutlined />}
                onClick={onRefresh}
                disabled={disabled}
                loading={refreshing}>
                {refreshLabel ?? t("common.buttons.refresh")}
              </Button>
            )}
            {actions}
          </Space>
        )}
      </div>
    </fieldset>
  );
};
