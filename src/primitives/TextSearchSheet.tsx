import { useState } from "react";
import { Button, Input } from "antd";
import { CloseCircleFilled } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { BottomSheet } from "./BottomSheet";
import type { TextOption } from "./textSearchOptions";
import { textSearchClass } from "./textSearchOptions";
import type { TextSearchPickProps } from "./TextSearch";
import { usePickSearch } from "./usePickSearch";
import "./TextSearchSheet.css";

/**
 * The bottom-sheet view of a pick-mode search (mobile): a read-only field
 * that opens a sheet with a search box and the matching rows. The matching,
 * rows and picking come from `usePickSearch`, the same as the dropdown view.
 * Picking a row closes the sheet.
 */
export function TextSearchSheet<T>(props: TextSearchPickProps<T>) {
  const { value, placeholder, className, disabled, loading } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { query, setQuery, options, selectedText, hasSelection, choose } =
    usePickSearch(props);

  const matches = options.filter(o => !o.isExtra);
  const extras = options.filter(o => o.isExtra);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const pick = (option: TextOption) => {
    close();
    choose(option.value);
  };

  // rc-input never shows `allowClear` on a read-only field, so the field
  // gets its own clear button instead (its only clear control).
  const clearButton =
    hasSelection && !disabled ? (
      <Button
        type="text"
        size="small"
        className="text-search-sheet-clear"
        icon={<CloseCircleFilled />}
        aria-label={t("common.clear")}
        onClick={() => choose(undefined)}
      />
    ) : (
      // Keeps the affix wrapper mounted, so the field's DOM doesn't change.
      <span />
    );

  return (
    <>
      <Input
        className={`text-search-sheet-trigger ${textSearchClass(className)}`}
        readOnly
        value={selectedText}
        placeholder={placeholder}
        disabled={disabled}
        suffix={clearButton}
        onClick={() => setOpen(true)}
        onKeyDown={e => {
          if (e.key === "Enter") setOpen(true);
        }}
      />
      <BottomSheet
        className="text-search-sheet"
        open={open}
        onClose={close}
        closeIcon={null}
        destroyOnHidden
        title={
          <Input
            autoFocus
            allowClear
            value={query}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={e => setQuery(e.target.value)}
          />
        }
        extra={
          <Button type="link" onClick={close}>
            {t("common.close")}
          </Button>
        }>
        <div className="text-search-sheet-results">
          <ul
            className="text-search-sheet-list"
            role="listbox"
            aria-busy={loading}>
            {matches.map(option => (
              <li key={option.key} role="presentation">
                <Button
                  type="text"
                  block
                  role="option"
                  aria-selected={option.value === value}
                  className="text-search-sheet-option"
                  onClick={() => pick(option)}>
                  {option.content}
                </Button>
              </li>
            ))}
          </ul>
          {/* The extra row is an action, not a choice, so it sits outside
            the listbox as a plain button. */}
          {extras.map(option => (
            <Button
              key={option.key}
              type="text"
              block
              className="text-search-sheet-option"
              onClick={() => pick(option)}>
              {option.content}
            </Button>
          ))}
        </div>
      </BottomSheet>
    </>
  );
}
