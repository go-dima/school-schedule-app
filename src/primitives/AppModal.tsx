import React, { createContext, useContext } from "react";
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
 * dialogs. A sheet takes `open`, `title`, `children`, `onCancel` (the close),
 * `onOk`, the OK/cancel text and button props, `confirmLoading`, `footer`,
 * `afterClose`, `destroyOnHidden`, `rootClassName` and the props named in
 * PASS_THROUGH below. Every other Modal prop is dropped on the sheet, without
 * a warning (callers pass `width` on purpose for the dialog): `width`,
 * `centered`, `style`, `styles`, `bodyStyle`, `maskStyle`, `modalRender`,
 * `focusTriggerAfterClose`, `wrapClassName`, `mousePosition`, `transitionName`,
 * `maskTransitionName`, `id`, `data-*`, `visible` and `destroyOnClose`.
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

// The sheet form of AppModal. For a `footer` function such as modalFooter()
// (which puts the buttons in a FormFooter, OK first) it hands over OK and
// cancel buttons like antd's Modal does; `footer` undefined is antd's own
// default pair, cancel then OK.
//
// The buttons are components that read the modal's props from a context, not
// closures made in ModalSheet's render: a component declared in a render is a
// new type every render, so React would remount the buttons (losing the focus
// ring, restarting the loading spinner, swallowing a tap).
const SheetButtonsContext = createContext<ModalProps>({});

const SheetOkBtn: React.FC = () => {
  const { t } = useTranslation();
  const { okText, okType, okButtonProps, confirmLoading, onOk } =
    useContext(SheetButtonsContext);
  return (
    <AppButton
      type={okType === "danger" ? "primary" : (okType ?? "primary")}
      danger={okType === "danger"}
      loading={confirmLoading}
      {...okButtonProps}
      onClick={onOk}>
      {okText ?? t("common.ok")}
    </AppButton>
  );
};

const SheetCancelBtn: React.FC = () => {
  const { t } = useTranslation();
  const { cancelText, cancelButtonProps, onCancel } =
    useContext(SheetButtonsContext);
  return (
    <AppButton {...cancelButtonProps} onClick={onCancel}>
      {cancelText ?? t("common.actions.cancel")}
    </AppButton>
  );
};

const defaultButtons = (
  <>
    <SheetCancelBtn />
    <SheetOkBtn />
  </>
);

const ModalSheet: React.FC<ModalProps> = props => {
  const {
    open,
    title,
    children,
    onCancel,
    footer,
    rootClassName,
    afterClose,
    afterOpenChange,
    destroyOnHidden = true,
  } = props;

  let footerNode: React.ReactNode;
  if (footer === undefined) {
    footerNode = defaultButtons;
  } else if (typeof footer === "function") {
    footerNode = footer(defaultButtons, {
      OkBtn: SheetOkBtn,
      CancelBtn: SheetCancelBtn,
    });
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
    <SheetButtonsContext.Provider value={props}>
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
        rootClassName={
          rootClassName ? `app-modal ${rootClassName}` : "app-modal"
        }
        className={
          passed.className ? `app-sheet ${passed.className}` : "app-sheet"
        }>
        {children}
      </BottomSheet>
    </SheetButtonsContext.Provider>
  );
};
