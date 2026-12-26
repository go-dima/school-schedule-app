import { createContext, useContext, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import type { KeyboardEvent } from "react";
import "./ToggleGroup.css";

// Native dblclick fires after two click events close together, so a naive
// onClick would apply-then-immediately-undo the toggle on every double
// click. Delaying the toggle by this long lets a following dblclick cancel
// it outright instead of visibly flashing through the toggled state.
const DOUBLE_CLICK_GRACE_MS = 250;

const TintContext = createContext(false);

/**
 * A host that tints the groups inside it: a `ToggleGroup` with no `tinted` of
 * its own takes this (`tinted={false}` still opts out). The filters sheet is
 * one, so a page's role filter is tinted there and plain on the bar, with the
 * page passing nothing.
 */
export const TintedToggleGroups = ({ children }: { children: ReactNode }) => (
  <TintContext.Provider value={true}>{children}</TintContext.Provider>
);

/** The antd preset colors ToggleGroup.css has active-state classes for. */
export type ToggleGroupColor = "red" | "orange" | "blue" | "green" | "purple";

export interface ToggleGroupOption<T extends string> {
  value: T;
  label: string;
  /** Active-state color, matching antd's preset Tag colors (e.g. from
   * ROLE_TAG_COLORS). Defaults to the component's neutral blue when omitted. */
  color?: ToggleGroupColor;
}

interface CommonProps<T extends string> {
  options: ToggleGroupOption<T>[];
  disabled?: boolean;
  /**
   * Every option with a colour is marked `toggle-group__option--tinted` and
   * names it (`toggle-group__option--color-<color>`), on or off (and
   * `--on` while on), and the group is marked `toggle-group--tinted`: an
   * option keeps its colour while it is off, and the one that is on is the
   * full wash, bold, with a thin ring (ToggleGroup.css). It works wherever the
   * group is; a group that does not say takes its host's choice
   * (`TintedToggleGroups`, the filters sheet), and a host otherwise only sets
   * density.
   */
  tinted?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

interface MultiProps<T extends string> extends CommonProps<T> {
  multiple: true;
  /** Currently-active (ON) values. Pass the full option list as the default
   * so "nothing filtered" reads as "all on". */
  value: T[];
  onChange: (value: T[]) => void;
  /** Double-click an option to select only it, deselecting the rest.
   * Defaults to true; pass false to disable. */
  doubleClickToIsolate?: boolean;
}

interface SingleProps<T extends string> extends CommonProps<T> {
  multiple?: false;
  /** The selected value, or undefined when nothing is chosen yet. */
  value: T | undefined;
  onChange: (value: T) => void;
}

export type ToggleGroupProps<T extends string> = MultiProps<T> | SingleProps<T>;

// Class names for one option button; the colors live in ToggleGroup.css.
function optionClassName(
  active: boolean,
  color?: ToggleGroupColor,
  tinted?: boolean
): string {
  const classes = ["toggle-group__option"];
  if (tinted && color) {
    classes.push(
      "toggle-group__option--tinted",
      `toggle-group__option--color-${color}`
    );
    if (active) classes.push("toggle-group__option--on");
  }
  if (active) {
    classes.push(
      color
        ? `toggle-group__option--active-${color}`
        : "toggle-group__option--active"
    );
  }
  return classes.join(" ");
}

// A tinted option repeats its label in data-label: the CSS reserves the width
// of the bold "on" label with it, so toggling an option moves nothing.
const labelAttr = (
  label: string,
  color?: ToggleGroupColor,
  tinted?: boolean
) => (tinted && color ? { "data-label": label } : {});

const groupClassName = (tinted?: boolean) =>
  tinted ? "toggle-group toggle-group--tinted" : "toggle-group";

// Segmented-look row of plain <button>s styled by our own CSS (not antd
// Segmented/Radio). With `multiple`, every option is toggled on/off on its
// own (user-management role filter, scope filter); otherwise exactly one
// option can be on, and it may start with none on so the user has to choose
// (signup role). Visual order follows DOM order: in RTL the first option is
// rightmost.
export function ToggleGroup<T extends string>(props: ToggleGroupProps<T>) {
  // A group that does not say takes what its host says (TintedToggleGroups).
  const inherited = useContext(TintContext);
  const tinted = props.tinted ?? inherited;
  return props.multiple ? (
    <MultiToggleGroup {...props} tinted={tinted} />
  ) : (
    <SingleToggleGroup {...props} tinted={tinted} />
  );
}

function MultiToggleGroup<T extends string>({
  options,
  value,
  onChange,
  doubleClickToIsolate = true,
  disabled = false,
  tinted,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: MultiProps<T>) {
  const pendingToggle = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (pendingToggle.current) clearTimeout(pendingToggle.current);
    };
  }, []);

  const toggle = (optionValue: T) => {
    onChange(
      value.includes(optionValue)
        ? value.filter(v => v !== optionValue)
        : [...value, optionValue]
    );
  };

  const handleClick = (optionValue: T) => {
    if (!doubleClickToIsolate) {
      toggle(optionValue);
      return;
    }
    if (pendingToggle.current) clearTimeout(pendingToggle.current);
    pendingToggle.current = setTimeout(() => {
      pendingToggle.current = null;
      toggle(optionValue);
    }, DOUBLE_CLICK_GRACE_MS);
  };

  const handleDoubleClick = (optionValue: T) => {
    if (pendingToggle.current) {
      clearTimeout(pendingToggle.current);
      pendingToggle.current = null;
    }
    onChange([optionValue]);
  };

  return (
    <div
      className={groupClassName(tinted)}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}>
      {options.map(option => {
        const active = value.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            className={optionClassName(active, option.color, tinted)}
            {...labelAttr(option.label, option.color, tinted)}
            aria-pressed={active}
            onClick={() => handleClick(option.value)}
            onDoubleClick={
              doubleClickToIsolate
                ? () => handleDoubleClick(option.value)
                : undefined
            }>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

// WAI-ARIA radio group pattern: only the checked option (or the first, when
// none is) is in the Tab order, and the arrow keys move and select.
// Left/right follow the reading direction, so in RTL the left arrow goes to
// the next option.
function SingleToggleGroup<T extends string>({
  options,
  value,
  onChange,
  disabled = false,
  tinted,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: SingleProps<T>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedIndex = options.findIndex(o => o.value === value);
  const tabStop = selectedIndex === -1 ? 0 : selectedIndex;

  const select = (index: number) => {
    const option = options[index];
    buttons.current[index]?.focus();
    if (option.value !== value) onChange(option.value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const count = options.length;
    const current = buttons.current.indexOf(event.currentTarget);
    const rtl =
      event.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
    let next: number | undefined;
    switch (event.key) {
      case "ArrowDown":
        next = current + 1;
        break;
      case "ArrowUp":
        next = current - 1;
        break;
      case "ArrowRight":
        next = rtl ? current - 1 : current + 1;
        break;
      case "ArrowLeft":
        next = rtl ? current + 1 : current - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    select((next + count) % count);
  };

  return (
    <div
      className={groupClassName(tinted)}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-disabled={disabled || undefined}>
      {options.map((option, index) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={el => (buttons.current[index] = el)}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={index === tabStop ? 0 : -1}
            disabled={disabled}
            className={optionClassName(checked, option.color, tinted)}
            {...labelAttr(option.label, option.color, tinted)}
            onClick={() => select(index)}
            onKeyDown={handleKeyDown}>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
