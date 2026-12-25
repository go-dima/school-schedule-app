import React from "react";
import { Drawer } from "antd";
import type { DrawerProps } from "antd";
import { useCloseWatcher } from "./useCloseWatcher";
import { useKeyboardInset } from "./useKeyboardInset";
import "./BottomSheet.css";

export type BottomSheetProps = Omit<DrawerProps, "placement" | "height">;

/**
 * A bottom sheet for mobile UI Mode: an antd Drawer from the bottom, 85% of
 * the dynamic viewport high and at most 640px wide, centred. Its body doesn't
 * scroll the page behind it, and its inputs stay at 16px so iOS doesn't zoom
 * in. A sheet opened over a sheet does not push the lower one (`push` off).
 * An AppForm inside keeps its footer pinned to the bottom. Every other
 * Drawer prop passes through; `className` is added to the sheet's own class
 * and `rootClassName` to the root's.
 *
 * Two platform extras, both progressive enhancement: where the browser has
 * `CloseWatcher` (Android Chrome) the back gesture closes the sheet; and while
 * the on-screen keyboard covers the bottom, the sheet lifts above it.
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  className,
  rootClassName,
  rootStyle,
  keyboard,
  ...props
}) => {
  // antd wants the click or key event; no caller reads it, so the platform's
  // close gesture passes a placeholder.
  const { onClose } = props;
  const watching = useCloseWatcher(
    props.open,
    onClose &&
      (() => onClose(new Event("close") as unknown as React.KeyboardEvent))
  );
  const inset = useKeyboardInset(props.open);
  return (
    <Drawer
      push={false}
      {...props}
      // The watcher also gets Esc; antd's own Esc handler would close twice.
      keyboard={keyboard ?? !watching}
      // One runtime value that CSS cannot know (the keyboard's height): a
      // custom property on the root, read by BottomSheet.css (ADR 0006).
      rootStyle={
        inset > 0
          ? ({
              ...rootStyle,
              "--sheet-keyboard-inset": `${inset}px`,
            } as React.CSSProperties)
          : rootStyle
      }
      className={className ? `bottom-sheet ${className}` : "bottom-sheet"}
      rootClassName={
        rootClassName
          ? `bottom-sheet-root ${rootClassName}`
          : "bottom-sheet-root"
      }
      placement="bottom"
      height="85dvh"
    />
  );
};
