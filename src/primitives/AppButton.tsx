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
export const AppButton: React.FC<AppButtonProps> = ({ accent, ...props }) =>
  accent ? (
    <Button color="orange" variant="solid" {...props} />
  ) : (
    <Button {...props} />
  );
