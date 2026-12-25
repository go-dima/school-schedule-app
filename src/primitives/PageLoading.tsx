import React from "react";
import { Spin, Typography } from "antd";
import "./PageLoading.css";

export interface PageLoadingProps {
  /** A line under the spinner, such as "Loading the schedule...". */
  label?: React.ReactNode;
  /** Fill the whole viewport: for screens outside the app shell (the auth
   * check in App.tsx). Inside the shell, leave it off: the loader takes the
   * free height of the shell's content area. */
  fullScreen?: boolean;
}

/**
 * The one page loading state: a large spinner, centred, with an optional
 * label. Inside the shell it grows into the content area (flex: 1), so a
 * loading page never scrolls.
 */
export const PageLoading: React.FC<PageLoadingProps> = ({
  label,
  fullScreen = false,
}) => (
  <div
    className={
      fullScreen ? "page-loading page-loading--full-screen" : "page-loading"
    }
    role="status"
    aria-busy="true">
    <Spin size="large" />
    {label && <Typography.Text type="secondary">{label}</Typography.Text>}
  </div>
);
