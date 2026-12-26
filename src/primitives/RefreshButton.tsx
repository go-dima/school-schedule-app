import { ActionButton } from "./ActionButton";

interface RefreshButtonProps {
  onRefresh?: () => void;
  refreshing?: boolean;
  disabled?: boolean;
  /** Defaults to the shared "רענן" translation. */
  label?: string;
  /** An icon with the label as its name and title (the compact bar). */
  iconOnly?: boolean;
}

/**
 * The bar's refresh button, built once: the `refresh` action, text or icon
 * only. FiltersBar puts it first in the actions group, or after the filters
 * button on the compact bar.
 */
export function RefreshButton({
  onRefresh,
  refreshing,
  disabled,
  label,
  iconOnly,
}: RefreshButtonProps) {
  return (
    <ActionButton
      action="refresh"
      iconOnly={iconOnly}
      onClick={onRefresh}
      disabled={disabled}
      loading={refreshing}>
      {label}
    </ActionButton>
  );
}
