// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import i18n from "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { ACTIONS, ACTION_ORDER, type Action } from "./actions";
import { ActionBar } from "./ActionBar";
import { ActionButton } from "./ActionButton";

const label = (action: Action) => i18n.t(ACTIONS[action].labelKey);
const buttonTexts = () =>
  screen.getAllByRole("button").map(b => b.textContent?.trim());

describe("actions", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("ACTION_ORDER lists every action once", () => {
    expect([...ACTION_ORDER].sort()).toEqual(Object.keys(ACTIONS).sort());
  });

  it("every action has a translated default label", () => {
    for (const action of ACTION_ORDER) {
      expect(label(action)).not.toBe(ACTIONS[action].labelKey);
    }
  });

  describe("ActionButton", () => {
    it("uses the default label, or children instead", () => {
      render(
        <>
          <ActionButton action="edit" />
          <ActionButton action="save">שמור שינויים</ActionButton>
        </>
      );
      expect(buttonTexts()).toEqual([label("edit"), "שמור שינויים"]);
    });

    it("iconOnly drops the text and sets title and aria-label", () => {
      render(<ActionButton action="print" iconOnly />);
      const button = screen.getByRole("button", { name: label("print") });
      expect(button.getAttribute("title")).toBe(label("print"));
      expect(button.textContent).toBe("");
    });

    it("delete and reject are danger; save and approve are primary", () => {
      render(
        <>
          <ActionButton action="delete" />
          <ActionButton action="reject" />
          <ActionButton action="save" />
          <ActionButton action="approve" />
        </>
      );
      const [del, reject, save, approve] = screen.getAllByRole("button");
      expect(del.className).toContain("ant-btn-dangerous");
      expect(reject.className).toContain("ant-btn-dangerous");
      expect(save.className).toContain("ant-btn-primary");
      expect(approve.className).toContain("ant-btn-primary");
    });
  });

  describe("ActionBar", () => {
    it("renders actions in ACTION_ORDER, whatever the key order", () => {
      render(
        <ActionBar
          actions={{
            cancel: {},
            delete: {},
            print: {},
            save: {},
            edit: {},
          }}
        />
      );
      expect(buttonTexts()).toEqual(
        (["save", "print", "edit", "delete", "cancel"] as Action[]).map(label)
      );
    });

    it("skips falsy actions and puts children last", () => {
      render(
        <ActionBar actions={{ cancel: {}, delete: false, save: {} }}>
          <span data-testid="warning">!</span>
        </ActionBar>
      );
      expect(buttonTexts()).toEqual([label("save"), label("cancel")]);
      const items = document.querySelectorAll(".ant-space-item");
      expect(items[items.length - 1].textContent).toBe("!");
    });

    it("a footer puts the note above the buttons; a toolbar puts it last", () => {
      const { container, rerender } = render(
        <ActionBar footer actions={{ save: {} }}>
          <span data-testid="note">!</span>
        </ActionBar>
      );
      const block = container.querySelector(".form-footer-block")!;
      expect(block.firstElementChild?.className).toBe("form-footer-note");
      expect(block.lastElementChild?.className).toContain("form-footer");
      rerender(
        <ActionBar actions={{ save: {} }}>
          <span data-testid="note">!</span>
        </ActionBar>
      );
      expect(container.querySelector(".form-footer-note")).toBeNull();
    });

    it("footer adds .form-footer; a toolbar does not", () => {
      const { container, rerender } = render(
        <ActionBar footer actions={{ save: {} }} />
      );
      expect(container.querySelector(".form-footer")).not.toBeNull();
      rerender(<ActionBar actions={{ save: {} }} />);
      expect(container.querySelector(".form-footer")).toBeNull();
    });
  });
});
