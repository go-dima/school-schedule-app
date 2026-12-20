import React from "react";
import { Space } from "antd";
import "./ActionBar.css";

export interface FormFooterProps {
  /** A warning or validation message, shown above the buttons. */
  note?: React.ReactNode;
  /** The buttons, first = rightmost in RTL. */
  children: React.ReactNode;
  className?: string;
}

/**
 * The shared modal and form footer: an optional note on its own line (block,
 * at the reading start, i.e. right), then the button group. The note comes
 * first in the DOM, so no CSS reordering.
 */
export const FormFooter: React.FC<FormFooterProps> = ({
  note,
  children,
  className,
}) => (
  <div className="form-footer-block">
    {note ? <div className="form-footer-note">{note}</div> : null}
    <Space className={["form-footer", className].filter(Boolean).join(" ")}>
      {children}
    </Space>
  </div>
);
