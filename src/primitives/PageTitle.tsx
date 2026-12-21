import React from "react";
import { Typography } from "antd";
import { CountIcon } from "./CountIcon";
import "./PageTitle.css";

export interface PageTitleProps {
  title: React.ReactNode;
  /** The page's icon; a count badge takes its place when `count` > 0. */
  icon: React.ReactNode;
  count?: number;
  level: 1 | 2 | 3 | 4 | 5;
  /** Added to the title's own class. */
  className?: string;
}

/**
 * The page title in the app shell (desktop header, mobile top bar): the icon
 * slot first (rightmost in RTL), then the text, which ellipsises while the
 * icon or badge stays visible.
 */
export const PageTitle: React.FC<PageTitleProps> = ({
  title,
  icon,
  count,
  level,
  className,
}) => (
  <Typography.Title
    level={level}
    className={className ? `app-page-title ${className}` : "app-page-title"}>
    <span className="app-page-title__icon">
      <CountIcon icon={icon} count={count} />
    </span>
    <span className="app-page-title__text">{title}</span>
  </Typography.Title>
);
