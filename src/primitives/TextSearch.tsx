import React from "react";
import { AutoComplete, Select } from "antd";
import { buildOptions, textSearchClass } from "./textSearchOptions";
import type { TextOption } from "./textSearchOptions";
import { usePickSearch } from "./usePickSearch";
import { TextSearchSheet } from "./TextSearchSheet";
import { usePrimitivesMode } from "./PrimitivesModeContext";

/** An extra dropdown row (e.g. "add student") for a query nothing matches. */
export interface TextSearchExtraOption {
  label: (query: string) => React.ReactNode;
  onSelect: (query: string) => void;
}

export interface TextSearchCommonProps<T> {
  items: T[];
  getText: (item: T) => string;
  /** Dropdown row content; defaults to the text. */
  renderOption?: (item: T) => React.ReactNode;
  /** Shown only when the trimmed query is non-empty and nothing matches. */
  extraOption?: TextSearchExtraOption;
  placeholder?: string;
  /** Added to the control's own `text-search` class. */
  className?: string;
  disabled?: boolean;
  loading?: boolean;
  autoFocus?: boolean;
  onBlur?: () => void;
}

/** Pick one item: the value is its key. */
export interface TextSearchPickProps<T> extends TextSearchCommonProps<T> {
  mode: "pick";
  value: string | null | undefined;
  getKey: (item: T) => string;
  /** The picked item, or undefined when cleared. */
  onSelect: (item: T | undefined) => void;
  onChange?: never;
}

/** Free text: the value is what was typed; a picked suggestion fills in its text. */
export interface TextSearchFilterProps<T> extends TextSearchCommonProps<T> {
  mode: "filter";
  value: string;
  onChange: (text: string) => void;
  getKey?: never;
  onSelect?: never;
}

export type TextSearchProps<T> =
  | TextSearchPickProps<T>
  | TextSearchFilterProps<T>;

/**
 * The one search box over a closed list (people's names, class titles).
 * Matching always goes through `matchesText` (trimmed, case-insensitive
 * substring).
 *
 * - `mode="pick"`: the picked item is the value. The view follows the UI
 *   mode (ADR 0007): the antd Select dropdown on desktop, a bottom sheet on
 *   mobile. Both views run on `usePickSearch`, so they match and pick the
 *   same way.
 * - `mode="filter"` (antd AutoComplete): the value is the typed text; picking
 *   a suggestion fills in its text. Enter keeps the typed text.
 */
export function TextSearch<T>(props: TextSearchProps<T>) {
  const uiMode = usePrimitivesMode();
  if (props.mode === "filter") return <FilterTextSearch {...props} />;
  return uiMode === "mobile" ? (
    <TextSearchSheet {...props} />
  ) : (
    <PickTextSearch {...props} />
  );
}

function PickTextSearch<T>(props: TextSearchPickProps<T>) {
  const {
    value,
    placeholder,
    className,
    disabled,
    loading,
    autoFocus,
    onBlur,
  } = props;
  const { query, setQuery, options, choose } = usePickSearch(props);

  return (
    <Select<string, TextOption>
      showSearch
      allowClear
      value={value ?? undefined}
      searchValue={query}
      onSearch={setQuery}
      // Closing (blur, Escape, a pick) drops the typed text so the selected
      // text shows again; rc-select doesn't report this to onSearch.
      onOpenChange={open => {
        if (!open) setQuery("");
      }}
      onChange={(key: string | undefined) => {
        setQuery("");
        choose(key);
      }}
      filterOption={false}
      options={options}
      optionRender={option => option.data.content}
      placeholder={placeholder}
      aria-label={placeholder}
      className={textSearchClass(className)}
      disabled={disabled}
      loading={loading}
      autoFocus={autoFocus}
      onBlur={onBlur}
    />
  );
}

function FilterTextSearch<T>(props: TextSearchFilterProps<T>) {
  const {
    getText,
    extraOption,
    value,
    onChange,
    placeholder,
    className,
    disabled,
    loading,
    autoFocus,
    onBlur,
  } = props;

  // The extra row's value is the query itself, so arrowing onto it shows
  // the typed text rather than an internal marker.
  const options = buildOptions(
    props,
    value,
    getText,
    (_item, index) => String(index),
    value.trim()
  ).map(({ content, ...option }) => ({ ...option, label: content }));

  return (
    <AutoComplete
      value={value}
      onChange={text => onChange(text ?? "")}
      onSelect={(_text, option) => {
        if (option.isExtra) {
          extraOption?.onSelect(value.trim());
          onChange("");
        }
      }}
      filterOption={false}
      options={options}
      allowClear
      notFoundContent={loading ? undefined : null}
      placeholder={placeholder}
      aria-label={placeholder}
      className={textSearchClass(className)}
      disabled={disabled}
      autoFocus={autoFocus}
      onBlur={onBlur}
    />
  );
}
