import React from "react";
import { Alert } from "antd";
import type { AlertProps } from "antd";
import { usePrimitivesMode } from "./PrimitivesModeContext";
import "./AppAlert.css";

export type AppAlertProps = AlertProps & {
  /** Render nothing in the compact (mobile) mode. For info text a phone does not need
   * (a page's "what this page is" box); an error or a warning never uses it. */
  hideInCompact?: boolean;
};

/**
 * An antd Alert with the app's one bottom gap: the theme's `margin` token
 * (16px), so the next block never needs its own margin. `className` is added
 * to the alert's own class; every other Alert prop passes through.
 */
export const AppAlert: React.FC<AppAlertProps> = ({
  className,
  hideInCompact,
  ...props
}) => {
  const mode = usePrimitivesMode();
  if (hideInCompact && mode === "mobile") return null;
  return (
    <Alert
      {...props}
      className={className ? `app-alert ${className}` : "app-alert"}
    />
  );
};
