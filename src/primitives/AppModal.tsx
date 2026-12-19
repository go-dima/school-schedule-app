import React from "react";
import { Modal } from "antd";
import type { ModalProps } from "antd";

export type AppModalProps = ModalProps;

/**
 * The app's dialog: an antd Modal that drops its content when hidden (so a
 * form inside starts fresh on every open) and has no footer, because the form
 * inside brings its own buttons. Pass `footer={modalFooter()}` for antd's
 * OK/cancel buttons, or `destroyOnHidden={false}` to keep the content; every
 * other Modal prop passes through.
 */
export const AppModal: React.FC<AppModalProps> = props => (
  <Modal destroyOnHidden footer={null} {...props} />
);
