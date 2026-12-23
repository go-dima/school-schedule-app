import React from "react";
import "./PageHeader.css";

export interface PageHeaderProps {
  /** The page title: a Typography.Title level 2 (an h2). */
  title: React.ReactNode;
  /** Buttons at the other end of the row. */
  actions?: React.ReactNode;
  /** Added to the header's own class. */
  className?: string;
}

/**
 * A page's title row: the title first (rightmost in RTL), the actions at the
 * other end. In a narrow content area the two stack and the title centres.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  actions,
  className,
}) => (
  <div className={className ? `page-header ${className}` : "page-header"}>
    {title}
    {actions}
  </div>
);
