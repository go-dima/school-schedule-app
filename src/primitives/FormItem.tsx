import React from "react";
import { Form } from "antd";
import type { FormItemProps as AntFormItemProps } from "antd";
import "./FormItem.css";

export interface FormItemProps extends AntFormItemProps {
  /** No margin below the item: the last field of a group, or a field whose
   * container already owns the spacing. */
  flush?: boolean;
}

const FormItemBase: React.FC<FormItemProps> = ({
  flush,
  className,
  ...props
}) => (
  <Form.Item
    {...props}
    className={
      [className, flush && "form-item--flush"].filter(Boolean).join(" ") ||
      undefined
    }
  />
);

/**
 * The app's form field: antd's Form.Item with a `flush` option. Every
 * Form.Item prop passes through; `FormItem.useStatus` is antd's.
 */
export const FormItem = Object.assign(FormItemBase, {
  useStatus: Form.Item.useStatus,
});
