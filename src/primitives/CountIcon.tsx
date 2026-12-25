import React from "react";
import { Badge } from "antd";

export interface CountIconProps {
  /** Shown while there is nothing to count. */
  icon: React.ReactNode;
  /** A small badge takes the icon's place when above 0. */
  count?: number;
  /** Added to whichever renders, the badge or the icon. antd's Menu sets
   * its item-icon class this way (it clones the icon with a className),
   * which spaces the label from the icon. Needs an element `icon`; a bare
   * string or number icon gets no class. */
  className?: string;
}

/**
 * An icon slot that turns into a small count badge (antd's default red) when
 * there is something to count: the sidebar item and the page title of
 * Pending Approvals. The one place for "the badge replaces the icon".
 */
export const CountIcon: React.FC<CountIconProps> = ({
  icon,
  count = 0,
  className,
}) => {
  if (count > 0) {
    return <Badge count={count} size="small" className={className} />;
  }
  if (className && React.isValidElement<{ className?: string }>(icon)) {
    const own = icon.props.className;
    return React.cloneElement(icon, {
      className: own ? `${own} ${className}` : className,
    });
  }
  return <>{icon}</>;
};
