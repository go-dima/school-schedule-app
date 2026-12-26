import React from "react";
import { Drawer } from "antd";
import type { DrawerProps } from "antd";
import { BottomSheet } from "./BottomSheet";
import { usePrimitivesMode } from "./PrimitivesModeContext";

export type AppDrawerProps = DrawerProps;

/**
 * The app's side drawer for details (class selection, class roster): opens
 * from the left, the side away from the RTL reading start, 400px wide with a
 * 16px body padding. Every Drawer prop can override these; `styles.body` is
 * merged over the default padding. In mobile mode it is a BottomSheet
 * instead (ADR 0007): `placement` and `width` do not apply, and the 16px
 * padding comes from the sheet's CSS.
 */
export const AppDrawer: React.FC<AppDrawerProps> = ({ styles, ...props }) => {
  const mode = usePrimitivesMode();
  if (mode === "mobile") {
    const { placement: _placement, width: _width, className, ...rest } = props;
    return (
      <BottomSheet
        {...rest}
        styles={styles}
        className={className ? `app-sheet ${className}` : "app-sheet"}
      />
    );
  }
  return (
    <Drawer
      placement="left"
      width={400}
      {...props}
      styles={{ ...styles, body: { padding: 16, ...styles?.body } }}
    />
  );
};
