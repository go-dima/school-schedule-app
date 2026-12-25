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
 * An email address on one line: it truncates at the end of the address with an
 * ellipsis, the title shows it in full, and copyable adds a copy button. A
 * plain span with dir="ltr", so the ellipsis lands at the end of the address
 * in an RTL page, and since antd's .ant-typography-rtl class would override
 * the dir attribute on a Typography element.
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
