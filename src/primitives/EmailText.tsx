import React from "react";
import { Typography } from "antd";
import "./EmailText.css";

export interface EmailTextProps {
  email?: string | null;
  /** Adds antd's copy button (no tooltip). */
  copyable?: boolean;
  className?: string;
}

/**
 * An email address in RTL text: dir="ltr" keeps its characters in order, it
 * truncates at its end with an ellipsis, and the title shows it in full. A
 * plain span, since antd's .ant-typography-rtl class would override the dir
 * attribute on a Typography element.
 */
export const EmailText: React.FC<EmailTextProps> = ({
  email,
  copyable,
  className,
}) => {
  if (!email) return null;
  const text = (
    <span
      className={className ? `email-text ${className}` : "email-text"}
      dir="ltr"
      title={email}>
      {email}
    </span>
  );
  return copyable ? (
    <Typography.Text copyable={{ text: email, tooltips: false }}>
      {text}
    </Typography.Text>
  ) : (
    text
  );
};
