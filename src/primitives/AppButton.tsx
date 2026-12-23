import React from "react";
import { Button } from "antd";
import type { ButtonProps } from "antd";

export type AppButtonProps = ButtonProps;

/**
 * The app's button: an antd Button with every prop passed through. A one-off
 * colour uses antd's colour presets at the call site (`color` + `variant`).
 */
export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  (props, ref) => <Button {...props} ref={ref} />
);
AppButton.displayName = "AppButton";
