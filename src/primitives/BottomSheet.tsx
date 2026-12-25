import React from "react";
import { Drawer } from "antd";
import type { DrawerProps } from "antd";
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
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  className,
  rootClassName,
  ...props
}) => (
  <Drawer
    push={false}
    {...props}
    className={className ? `bottom-sheet ${className}` : "bottom-sheet"}
    rootClassName={
      rootClassName ? `bottom-sheet-root ${rootClassName}` : "bottom-sheet-root"
    }
    placement="bottom"
    height="85dvh"
  />
);
