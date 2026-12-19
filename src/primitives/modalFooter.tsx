import React from "react";
import { Modal, Space, type ModalFuncProps } from "antd";
import "./ActionBar.css";

/**
 * A Modal or Modal.confirm footer: the shared .form-footer group with OK
 * rightmost, cancel to its left, then `extra` (e.g. a validation message).
 */
export const modalFooter =
  (extra?: React.ReactNode): ModalFuncProps["footer"] =>
  (_, { OkBtn, CancelBtn }) => (
    <Space className="form-footer">
      <OkBtn />
      <CancelBtn />
      {extra}
    </Space>
  );

/** The plain OK-then-cancel footer. */
export const okFirstFooter = modalFooter();

/**
 * A confirm for a destructive action (delete, demote): a red OK, rightmost.
 * Cancel keeps antd's localised default label unless `cancelText` is given.
 */
export const confirmDanger = (props: Omit<ModalFuncProps, "footer">) =>
  Modal.confirm({
    ...props,
    okButtonProps: { ...props.okButtonProps, danger: true },
    footer: okFirstFooter,
  });
