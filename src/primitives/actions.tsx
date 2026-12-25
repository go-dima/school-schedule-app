import React from "react";
import {
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  PrinterOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import type { ButtonProps } from "antd";
import type { MenuItemType } from "antd/es/menu/interface";
import i18next from "i18next";

/** The shared actions. Each has one look (icon, type, danger) and one label. */
export type Action =
  | "save"
  | "approve"
  | "print"
  | "refresh"
  | "edit"
  | "delete"
  | "reject"
  | "cancel";

export interface ActionSpec {
  icon?: React.ReactNode;
  type?: ButtonProps["type"];
  danger?: boolean;
  /** i18n key of the default label (callers can pass their own). */
  labelKey: string;
}

/** One table for the look of every action. Save and cancel have no icon. */
export const ACTIONS: Record<Action, ActionSpec> = {
  save: { type: "primary", labelKey: "common.actions.save" },
  approve: {
    type: "primary",
    icon: <CheckOutlined />,
    labelKey: "common.actions.approve",
  },
  print: { icon: <PrinterOutlined />, labelKey: "common.actions.print" },
  refresh: { icon: <ReloadOutlined />, labelKey: "common.actions.refresh" },
  edit: { icon: <EditOutlined />, labelKey: "common.actions.edit" },
  delete: {
    danger: true,
    icon: <DeleteOutlined />,
    labelKey: "common.actions.delete",
  },
  reject: {
    danger: true,
    icon: <CloseOutlined />,
    labelKey: "common.actions.reject",
  },
  cancel: { labelKey: "common.actions.cancel" },
};

/**
 * The one order actions appear in, in reading order: the first renders
 * rightmost (RTL). Footers: save/approve, delete, cancel. Toolbars: print,
 * refresh, edit, delete.
 */
export const ACTION_ORDER: readonly Action[] = [
  "save",
  "approve",
  "print",
  "refresh",
  "edit",
  "delete",
  "reject",
  "cancel",
];

/**
 * A Dropdown/Menu item for an action: its icon, danger and default label
 * from ACTIONS. `key` defaults to the action; other item props pass through.
 */
export const actionMenuItem = (
  action: Action,
  item: Partial<MenuItemType> = {}
): MenuItemType => {
  const { icon, danger, labelKey } = ACTIONS[action];
  return {
    key: action,
    icon,
    danger,
    label: i18next.t(labelKey),
    ...item,
  };
};
