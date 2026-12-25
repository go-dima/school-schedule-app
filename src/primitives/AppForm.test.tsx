// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Input } from "antd";
import i18n from "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { ACTIONS } from "./actions";
import { AppForm } from "./AppForm";
import { FormItem } from "./FormItem";

const form = () => document.querySelector("form") as HTMLFormElement;
const footerItem = () =>
  document.querySelector(".app-form__footer") as HTMLElement | null;

describe("AppForm", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("is a vertical form with the app-form class and the caller's class", () => {
    render(<AppForm className="extra" />);
    expect(form().classList.contains("ant-form-vertical")).toBe(true);
    expect(form().classList.contains("app-form")).toBe(true);
    expect(form().classList.contains("extra")).toBe(true);
  });

  it("passes antd Form props through (layout, noValidate, component)", () => {
    const { unmount } = render(<AppForm layout="horizontal" noValidate />);
    expect(form().classList.contains("ant-form-horizontal")).toBe(true);
    expect(form().noValidate).toBe(true);
    unmount();
    render(<AppForm component="div" />);
    expect(document.querySelector("form")).toBeNull();
    expect(document.querySelector("div.app-form")).not.toBeNull();
  });

  it("renders the actions in ACTION_ORDER in the footer item, after the fields", () => {
    render(
      <AppForm
        actions={{
          cancel: { onClick: () => {} },
          save: { htmlType: "submit" },
        }}>
        <FormItem label="שם">
          <Input />
        </FormItem>
      </AppForm>
    );
    const footer = footerItem();
    expect(footer).not.toBeNull();
    expect(footer?.querySelector(".form-footer")).not.toBeNull();
    const labels = Array.from(footer!.querySelectorAll("button")).map(b =>
      b.textContent?.replace(/\s/g, "")
    );
    expect(labels).toEqual([
      i18n.t(ACTIONS.save.labelKey).replace(/\s/g, ""),
      i18n.t(ACTIONS.cancel.labelKey).replace(/\s/g, ""),
    ]);
    // The footer is the form's last item.
    const items = form().querySelectorAll(":scope > .ant-form-item");
    expect(items[items.length - 1]).toBe(footer);
  });

  it("shows the note above the buttons", () => {
    render(<AppForm actions={{ save: {} }} note={<span>הערה</span>} />);
    const note = screen.getByText("הערה");
    const button = footerItem()!.querySelector("button")!;
    expect(
      note.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("a custom footer wins over actions and sits in the same footer item", () => {
    render(
      <AppForm
        actions={{ save: {} }}
        footer={<button type="submit">כניסה</button>}
        footerClassName="sticky"
      />
    );
    const footer = footerItem()!;
    expect(footer.classList.contains("sticky")).toBe(true);
    expect(footer.querySelectorAll("button")).toHaveLength(1);
    expect(footer.textContent).toBe("כניסה");
    expect(footer.querySelector(".form-footer")).toBeNull();
  });

  it("a false footer (a conditional slot) falls back to the actions", () => {
    render(<AppForm actions={{ save: {} }} footer={false} />);
    expect(footerItem()?.querySelector(".form-footer")).not.toBeNull();
  });

  it("has no footer item without actions or footer", () => {
    render(
      <AppForm>
        <FormItem label="שם">
          <Input />
        </FormItem>
      </AppForm>
    );
    expect(footerItem()).toBeNull();
  });

  it("submits with the typed values through the save button", async () => {
    const onFinish = vi.fn();
    render(
      <AppForm<{ name: string }>
        initialValues={{ name: "דנה" }}
        onFinish={onFinish}
        actions={{ save: { htmlType: "submit" } }}>
        <FormItem name="name" label="שם">
          <Input />
        </FormItem>
      </AppForm>
    );
    fireEvent.click(footerItem()!.querySelector("button")!);
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ name: "דנה" }));
  });
});
