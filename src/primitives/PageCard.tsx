import React from "react";
import { Card } from "antd";
import type { CardProps } from "antd";
import "./PageCard.css";

export type PageCardProps = CardProps;

/**
 * The card that holds a page's main content (a management table): an antd
 * Card with a soft shadow; its rounded corners come from antd's
 * borderRadiusLG token. `className` is added to the card's own class; every
 * other Card prop passes through.
 */
export const PageCard: React.FC<PageCardProps> = ({ className, ...props }) => (
  <Card
    {...props}
    className={className ? `page-card ${className}` : "page-card"}
  />
);
