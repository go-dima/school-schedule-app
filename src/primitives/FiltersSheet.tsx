import { FilterOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { AppButton } from "./AppButton";
import { BottomSheet } from "./BottomSheet";
import { FilterLabel } from "./FilterField";
import type { PlacedItem } from "./splitByPlace";
import { FormFooter } from "./FormFooter";
import { TintedToggleGroups } from "./ToggleGroup";
import "./FiltersSheet.css";

interface FiltersSheetButtonProps {
  /** Filters in force inside the sheet; shown in the text when above 0. */
  activeCount?: number;
  open: boolean;
  disabled?: boolean;
  onClick: () => void;
}

/** The "סינון (n)" button on the mobile bar that opens the filters sheet. */
export function FiltersSheetButton({
  activeCount = 0,
  open,
  disabled,
  onClick,
}: FiltersSheetButtonProps) {
  const { t } = useTranslation();
  return (
    <AppButton
      className="filters-sheet-button"
      icon={<FilterOutlined />}
      aria-haspopup="dialog"
      aria-expanded={open}
      disabled={disabled}
      onClick={onClick}>
      {activeCount > 0
        ? t("filtersBar.titleCount", { count: activeCount })
        : t("filtersBar.title")}
    </AppButton>
  );
}

interface FiltersSheetProps {
  open: boolean;
  onClose: () => void;
  /** The filters in the sheet, in order: the first is on top. */
  items: PlacedItem[];
  /** Adds the "נקה" button, which clears every filter. */
  onClearAll?: () => void;
  disabled?: boolean;
}

/**
 * The filters of a `FiltersBar` in mobile mode. Filters apply as they are
 * chosen, so there is no apply button: the footer closes the sheet ("סגור")
 * and clears everything ("נקה"; locked with the rest while `disabled`). A
 * role toggle group in it is tinted (it keeps its colour while off): the
 * sheet says so, the page passes nothing.
 */
export function FiltersSheet({
  open,
  onClose,
  items,
  onClearAll,
  disabled,
}: FiltersSheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      className="filters-sheet"
      open={open}
      onClose={onClose}
      destroyOnHidden
      title={t("filtersBar.title")}
      footer={
        <FormFooter>
          <AppButton type="primary" onClick={onClose}>
            {t("common.close")}
          </AppButton>
          {onClearAll && (
            <AppButton onClick={onClearAll} disabled={disabled}>
              {t("common.clear")}
            </AppButton>
          )}
        </FormFooter>
      }>
      {/* The sheet is a portal, outside the bar's disabled fieldset, so it
          locks its own controls the same way. */}
      <TintedToggleGroups>
        <fieldset className="filters-sheet__items" disabled={disabled}>
          {items.map(item => (
            <div key={item.key} className="filters-sheet__item">
              {item.label && (
                <FilterLabel
                  className="filters-sheet__label"
                  label={item.label}
                />
              )}
              {item.node}
            </div>
          ))}
        </fieldset>
      </TintedToggleGroups>
    </BottomSheet>
  );
}
