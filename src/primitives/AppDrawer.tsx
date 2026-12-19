import React from "react";
import { Drawer } from "antd";
import type { DrawerProps } from "antd";

export type AppDrawerProps = DrawerProps;

/**
 * The app's side drawer for details (class selection, class roster): opens
 * from the left, the side away from the RTL reading start, 400px wide with a
 * 16px body padding. Every Drawer prop can override these; `styles.body` is
 * merged over the default padding. For the mobile bottom sheet use
 * BottomSheet.
 */
export const AppDrawer: React.FC<AppDrawerProps> = ({ styles, ...props }) => (
  <Drawer
    placement="left"
    width={400}
    {...props}
    styles={{ ...styles, body: { padding: 16, ...styles?.body } }}
  />
);
