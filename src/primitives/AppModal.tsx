import React from "react";
import { Modal } from "antd";
import type { DrawerProps, ModalProps } from "antd";
import { useTranslation } from "react-i18next";
import { AppButton } from "./AppButton";
import { BottomSheet } from "./BottomSheet";
import { usePrimitivesMode } from "./PrimitivesModeContext";

export type AppModalProps = ModalProps & {
  /** `false` keeps a small dialog (a short warning with a few buttons) a
   * dialog in mobile mode, where it would be a nearly empty sheet. */
  sheet?: boolean;
};

/**
 * The app's dialog: an antd Modal that drops its content when hidden (so a
 * form inside starts fresh on every open) and has no footer, because the form
 * inside brings its own buttons. Pass `footer={modalFooter()}` for antd's
 * OK/cancel buttons, or `destroyOnHidden={false}` to keep the content.
 * `rootClassName` is added to its own `app-modal` class; every other Modal
 * prop passes through. The form look comes from the form (AppForm), not the
 * dialog.
 *
 * In mobile mode it is a BottomSheet instead (ADR 0007), unless `sheet` is
 * false. Static `Modal.confirm` calls never come through here and stay
 * dialogs.
 */
export const AppModal: React.FC<AppModalProps> = ({
  sheet = true,
  rootClassName,
  ...props
}) => {
  const mode = usePrimitivesMode();
  if (mode === "mobile" && sheet) {
    return (
      <ModalSheet footer={null} {...props} rootClassName={rootClassName} />
    );
  }
  return (
    <Modal
      destroyOnHidden
      footer={null}
      {...props}
      rootClassName={rootClassName ? `app-modal ${rootClassName}` : "app-modal"}
    />
  );
};

// The props handed to the sheet by name, apart from the ones mapped below.
// An allow-list, not a spread: Modal-only props (`okText`, `wrapClassName`,
// `mousePosition`, ...) would otherwise reach the DOM. Dropped on purpose:
// `width`, `centered` (a sheet is bottom-anchored and at most 640px wide),
// `style` (ADR 0006) and the Modal-only ones listed above.
const PASS_THROUGH = [
  "className",
  "maskClosable",
  "keyboard",
  "mask",
  "zIndex",
  "getContainer",
  "forceRender",
  "closeIcon",
  "classNames",
  "closable",
  "loading",
] as const;

// The sheet form of AppModal. It builds the OK and cancel buttons the way
// antd's Modal does, for a `footer` function such as modalFooter() (which puts
// them in a FormFooter, OK first); `footer` undefined is antd's own default
// pair, cancel then OK.
const ModalSheet: React.FC<ModalProps> = props => {
  const { t } = useTranslation();
  const {
    open,
    title,
    children,
    onOk,
    onCancel,
    okText,
    cancelText,
    okType,
    okButtonProps,
    cancelButtonProps,
    confirmLoading,
    footer,
    rootClassName,
    afterClose,
    afterOpenChange,
    destroyOnHidden = true,
  } = props;

  const OkBtn = () => (
    <AppButton
      type={okType === "danger" ? "primary" : (okType ?? "primary")}
      danger={okType === "danger"}
      loading={confirmLoading}
      {...okButtonProps}
      onClick={onOk}>
      {okText ?? t("common.ok")}
    </AppButton>
  );
  const CancelBtn = () => (
    <AppButton {...cancelButtonProps} onClick={onCancel}>
      {cancelText ?? t("common.actions.cancel")}
    </AppButton>
  );

  let footerNode: React.ReactNode;
  if (footer === undefined) {
    footerNode = (
      <>
        <CancelBtn />
        <OkBtn />
      </>
    );
  } else if (typeof footer === "function") {
    footerNode = footer(
      <>
        <CancelBtn />
        <OkBtn />
      </>,
      { OkBtn, CancelBtn }
    );
  } else {
    footerNode = footer;
  }

  const passed: Partial<DrawerProps> = {};
  for (const key of PASS_THROUGH) {
    if (props[key] !== undefined) {
      (passed as Record<string, unknown>)[key] = props[key];
    }
  }

  return (
    <BottomSheet
      {...passed}
      open={open}
      title={title}
      onClose={onCancel as DrawerProps["onClose"]}
      footer={footerNode}
      destroyOnHidden={destroyOnHidden}
      afterOpenChange={isOpen => {
        afterOpenChange?.(isOpen);
        if (!isOpen) afterClose?.();
      }}
      rootClassName={rootClassName ? `app-modal ${rootClassName}` : "app-modal"}
      className={
        passed.className ? `app-sheet ${passed.className}` : "app-sheet"
      }>
      {children}
    </BottomSheet>
  );
};
