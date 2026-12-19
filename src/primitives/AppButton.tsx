import React from "react";
import { Button } from "antd";
import type { ButtonProps } from "antd";

export interface AppButtonProps extends ButtonProps {
  /** A solid orange button for actions that stand apart from the primary
   * blue, such as replacing a lesson with a schedule override. */
  accent?: boolean;
}

/**
 * The app's button: an antd Button, plus the `accent` tone (antd's preset
 * orange, solid) so callers do not paint colours inline. Every Button prop
 * passes through.
 */
export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  ({ accent, ...props }, ref) =>
    accent ? (
      <Button color="orange" variant="solid" {...props} ref={ref} />
    ) : (
      <Button {...props} ref={ref} />
    )
);
AppButton.displayName = "AppButton";
