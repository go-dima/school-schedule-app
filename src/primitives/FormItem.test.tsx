// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Form, Input } from "antd";
import { stubMatchMedia } from "../testUtils/antdDom";
import { FormItem } from "./FormItem";

const item = () => document.querySelector(".ant-form-item") as HTMLElement;

describe("FormItem", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("flush adds the flush class next to the caller's class", () => {
    render(
      <Form>
        <FormItem flush className="extra">
          <Input />
        </FormItem>
      </Form>
    );
    expect(item().classList.contains("form-item--flush")).toBe(true);
    expect(item().classList.contains("extra")).toBe(true);
  });

  it("without flush adds no class and passes Form.Item props through", () => {
    render(
      <Form>
        <FormItem label="שם" extra="עזרה">
          <Input />
        </FormItem>
      </Form>
    );
    expect(item().classList.contains("form-item--flush")).toBe(false);
    expect(screen.getByText("שם")).toBeTruthy();
    expect(screen.getByText("עזרה")).toBeTruthy();
  });

  it("keeps antd's useStatus static", () => {
    expect(FormItem.useStatus).toBe(Form.Item.useStatus);
  });
});
