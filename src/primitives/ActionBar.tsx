import React from "react";
import { Space } from "antd";
import { ActionButton, type ActionButtonProps } from "./ActionButton";
import { ACTION_ORDER, type Action } from "./actions";
import { FormFooter } from "./FormFooter";
import "./ActionBar.css";

export type ActionBarActions = Partial<
  Record<Action, Omit<ActionButtonProps, "action"> | false | undefined>
>;

export interface ActionBarProps {
  /** The actions to show; they render in ACTION_ORDER, whatever the key
   * order here. A falsy value skips the action. */
  actions: ActionBarActions;
  /** A toolbar: rendered after the actions (leftmost). A footer: shown on its
   * own line above the buttons, e.g. a validation message. */
  children?: React.ReactNode;
  /** A modal or form footer: `.form-footer`, on the left edge. */
  footer?: boolean;
  className?: string;
}

/**
 * A row of shared actions in the one canonical order (first = rightmost in
 * RTL). Callers say which actions, never where they go.
 */
export const ActionBar: React.FC<ActionBarProps> = ({
  actions,
  children,
  footer,
  className,
}) => {
  const buttons = ACTION_ORDER.map(action => {
    const props = actions[action];
    return props ? (
      <ActionButton key={action} action={action} {...props} />
    ) : null;
  });
  if (footer) {
    return (
      <FormFooter note={children} className={className}>
        {buttons}
      </FormFooter>
    );
  }
  return (
    <Space className={className}>
      {buttons}
      {children}
    </Space>
  );
};
