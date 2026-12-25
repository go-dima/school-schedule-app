import React from "react";
import { Modal, type ModalFuncProps } from "antd";
import i18next from "i18next";
import { FormFooter } from "./FormFooter";

/**
 * A Modal or Modal.confirm footer: the shared .form-footer group with OK
 * rightmost, cancel to its left; `extra` (e.g. a validation message) goes on
 * its own line above them.
 */
export const modalFooter =
  (extra?: React.ReactNode): ModalFuncProps["footer"] =>
  (_, { OkBtn, CancelBtn }) => (
    <FormFooter note={extra}>
      <OkBtn />
      <CancelBtn />
    </FormFooter>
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

export interface ConfirmDeleteProps
  extends Omit<ModalFuncProps, "footer" | "title" | "content" | "okText"> {
  /** The noun with its article, e.g. t("students.page.deleteEntity"). */
  entity: string;
  /** What the delete does, shown under the title. */
  description: React.ReactNode;
  /** "remove" for unlinking rather than deleting (a child from a parent). */
  verb?: "delete" | "remove";
}

/**
 * The delete (or remove) confirm: the shared "Are you sure you want to
 * {verb} {entity}?" title and "Yes, {verb}" OK on top of confirmDanger.
 */
export const confirmDelete = ({
  entity,
  description,
  verb = "delete",
  ...props
}: ConfirmDeleteProps) =>
  confirmDanger({
    ...props,
    title: i18next.t("common.confirmDelete.title", {
      verb: i18next.t(`common.confirmDelete.verb.${verb}`),
      entity,
    }),
    content: description,
    okText: i18next.t(`common.confirmDelete.ok.${verb}`),
  });
