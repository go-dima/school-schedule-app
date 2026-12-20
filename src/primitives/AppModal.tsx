import React from "react";
import { Modal } from "antd";
import type { ModalProps } from "antd";
import "./AppModal.css";

export type AppModalProps = ModalProps;

/**
 * The app's dialog: an antd Modal that drops its content when hidden (so a
 * form inside starts fresh on every open) and has no footer, because the form
 * inside brings its own buttons. Pass `footer={modalFooter()}` for antd's
 * OK/cancel buttons, or `destroyOnHidden={false}` to keep the content.
 * `rootClassName` is added to its own `app-modal` class, which carries the
 * form look (AppModal.css); every other Modal prop passes through.
 */
export const AppModal: React.FC<AppModalProps> = ({
  rootClassName,
  ...props
}) => (
  <Modal
    destroyOnHidden
    footer={null}
    {...props}
    rootClassName={rootClassName ? `app-modal ${rootClassName}` : "app-modal"}
  />
);
