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
export const ActionButton = React.forwardRef<
  HTMLButtonElement,
  ActionButtonProps
>(({ action, iconOnly, children, ...props }, ref) => {
  const { t } = useTranslation();
  const { icon, type, danger, labelKey } = ACTIONS[action];
  const label = children ?? t(labelKey);
  // A non-string label still needs an accessible name: use the default.
  const name = typeof label === "string" ? label : t(labelKey);
  const iconOnlyProps = iconOnly ? { title: name, "aria-label": name } : {};

  return (
    <AppButton
      icon={icon}
      type={type}
      danger={danger}
      {...iconOnlyProps}
      {...props}
      ref={ref}>
      {iconOnly ? undefined : label}
    </AppButton>
  );
});
ActionButton.displayName = "ActionButton";
