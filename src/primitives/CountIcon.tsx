import React from "react";
import { Badge } from "antd";

export interface CountIconProps {
  /** Shown while there is nothing to count. */
  icon: React.ReactNode;
  /** A small badge takes the icon's place when above 0. */
  count?: number;
}

/**
 * An icon slot that turns into a small count badge (antd's default red) when
 * there is something to count: the sidebar item and the page title of
 * Pending Approvals. The one place for "the badge replaces the icon".
 */
export const CountIcon: React.FC<CountIconProps> = ({ icon, count = 0 }) =>
  count > 0 ? <Badge count={count} size="small" /> : <>{icon}</>;
