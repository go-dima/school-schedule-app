import { useRef, useState } from "react";
import { Button, Input } from "antd";
import { DownOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { BottomSheet } from "./BottomSheet";
import type { TextOption } from "./textSearchOptions";
import { textSearchClass } from "./textSearchOptions";
import type { TextSearchPickProps } from "./TextSearch";
import { usePickSearch } from "./usePickSearch";
import "./TextSearchSheet.css";

/**
 * The bottom-sheet view of a pick-mode search (mobile): a name button (the
 * pick, or the placeholder) that opens a sheet with a search box and the
 * matching rows, plus a "נקה" button while something is picked. The matching,
 * rows and picking come from `usePickSearch`, the same as the dropdown view.
 * Picking a row closes the sheet.
 */
export function TextSearchSheet<T>(props: TextSearchPickProps<T>) {
  const { value, placeholder, className, disabled, loading } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const nameRef = useRef<HTMLButtonElement>(null);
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

  return (
    <>
      <div
        className={`text-search-sheet-trigger ${textSearchClass(className)}`}>
        <Button
          type="link"
          className="text-search-sheet-name"
          ref={nameRef}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => setOpen(true)}>
          <span>{selectedText || placeholder}</span>
          <DownOutlined aria-hidden />
        </Button>
        {hasSelection && !disabled && (
          <Button
            type="text"
            className="text-search-sheet-clear"
            // Starts with the visible text (label in name), then says which
            // picker it clears.
            aria-label={`${t("common.clear")} ${placeholder ?? ""}`.trim()}
            onClick={() => {
              choose(undefined);
              // The clear button unmounts; keep focus in the picker.
              nameRef.current?.focus();
            }}>
            {t("common.clear")}
          </Button>
        )}
      </div>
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
