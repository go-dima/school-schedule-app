import React from "react";
import { Form } from "antd";
import type { FormProps } from "antd";
import { ActionBar, type ActionBarActions } from "./ActionBar";
import { FormItem } from "./FormItem";
import "./AppForm.css";

export interface AppFormProps<T> extends Omit<FormProps<T>, "children"> {
  /** The fields (no render function: the footer follows them). */
  children?: React.ReactNode;
  /** The shared footer: an ActionBar footer (left edge, ACTION_ORDER) in a
   * footer item, 24px below the last field and nothing after it. */
  actions?: ActionBarActions;
  /** A warning or validation message above the footer buttons. */
  note?: React.ReactNode;
  /** A custom footer in the same footer item (the auth pages' full-width
   * submit); wins over `actions`. */
  footer?: React.ReactNode;
  /** A class on the footer item, e.g. a sticky footer in a sheet. */
  footerClassName?: string;
}

/**
 * The app's form: vertical antd Form with the form look (AppForm.css) and
 * one footer. Callers pass `actions` (or `footer`), never their own button
 * row. Every antd Form prop passes through; pass the values type
 * (`AppForm<Values>`) to type `form` and `onFinish` (antd's default is any).
 */
export function AppForm<T = any>({
  actions,
  note,
  footer,
  footerClassName,
  className,
  children,
  ...props
}: AppFormProps<T>) {
  // `||`, not `??`: a conditional slot (`footer={cond && <X />}`) that is
  // false falls back to the actions.
  const footerContent =
    footer ||
    (actions ? (
      <ActionBar footer actions={actions}>
        {note}
      </ActionBar>
    ) : null);
  return (
    <Form<T>
      layout="vertical"
      {...props}
      className={["app-form", className].filter(Boolean).join(" ")}>
      {children}
      {footerContent ? (
        <FormItem
          className={["app-form__footer", footerClassName]
            .filter(Boolean)
            .join(" ")}>
          {footerContent}
        </FormItem>
      ) : null}
    </Form>
  );
}
