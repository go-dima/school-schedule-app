import React from "react";
import { Alert } from "antd";
import type { AlertProps } from "antd";
import "./AppAlert.css";

export type AppAlertProps = AlertProps;

/**
 * An antd Alert with the app's one bottom gap: the theme's `margin` token
 * (16px), so the next block never needs its own margin. `className` is added
 * to the alert's own class; every other Alert prop passes through.
 */
export const AppAlert: React.FC<AppAlertProps> = ({ className, ...props }) => (
  <Alert
    {...props}
    className={className ? `app-alert ${className}` : "app-alert"}
  />
);
