import React from "react";
import { useTranslation } from "react-i18next";
import { AppButton, type AppButtonProps } from "./AppButton";
import { ACTIONS, type Action } from "./actions";

export interface ActionButtonProps extends AppButtonProps {
  action: Action;
  /** Icon only: no text; the label becomes the title and aria-label. */
  iconOnly?: boolean;
}

/**
 * A button for one of the shared actions: the icon, type, danger and default
 * label come from ACTIONS. Children replace the label; every AppButton prop
 * passes through (pass `type` or `size` for text and link variants).
 */
export const ActionButton: React.FC<ActionButtonProps> = ({
  action,
  iconOnly,
  children,
  ...props
}) => {
  const { t } = useTranslation();
  const { icon, type, danger, labelKey } = ACTIONS[action];
  const label = children ?? t(labelKey);
  const iconOnlyProps =
    iconOnly && typeof label === "string"
      ? { title: label, "aria-label": label }
      : {};

  return (
    <AppButton
      icon={icon}
      type={type}
      danger={danger}
      {...iconOnlyProps}
      {...props}>
      {iconOnly ? undefined : label}
    </AppButton>
  );
};
