// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Modal } from "antd";
import "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { confirmDanger, confirmDelete, modalFooter } from "./modalFooter";
import { PrimitivesModeProvider } from "./PrimitivesModeProvider";

describe("confirmDanger", () => {
  beforeAll(stubMatchMedia);
  afterEach(() => {
    Modal.destroyAll();
    cleanup();
  });

  it("renders a red OK first (rightmost), then cancel, in .form-footer", async () => {
    act(() => {
      confirmDanger({ title: "למחוק?", okText: "מחק", cancelText: "לא" });
    });
    await waitFor(() => screen.getByText("למחוק?"));
    const footer = document.querySelector(".form-footer");
    expect(footer).not.toBeNull();
    const buttons = Array.from(footer!.querySelectorAll("button"));
    expect(buttons.map(b => b.textContent?.replace(/\s/g, ""))).toEqual([
      "מחק",
      "לא",
    ]);
    expect(buttons[0].className).toContain("ant-btn-dangerous");
  });
});

describe("modalFooter extra", () => {
  beforeAll(stubMatchMedia);
  afterEach(() => {
    Modal.destroyAll();
    cleanup();
  });

  it("puts the extra on its own line above the buttons", async () => {
    act(() => {
      Modal.confirm({
        title: "כותרת",
        footer: modalFooter(<span>אזהרה</span>),
      });
    });
    const warning = await waitFor(() => screen.getByText("אזהרה"));
    const block = warning.closest(".form-footer-block")!;
    expect(block.firstElementChild).toBe(warning.closest(".form-footer-note"));
    expect(block.lastElementChild?.className).toContain("form-footer");
  });
});

describe("confirmDelete", () => {
  beforeAll(stubMatchMedia);
  afterEach(() => {
    Modal.destroyAll();
    cleanup();
  });

  // Earlier tests' modals may still be closing: read the footer of the
  // modal that holds this test's text.
  const footerButtons = async (text: string) => {
    const el = await waitFor(() => screen.getByText(text));
    const footer = el.closest(".ant-modal")?.querySelector(".form-footer");
    return Array.from(footer?.querySelectorAll("button") ?? []);
  };
  const label = (b: HTMLElement) => b.textContent?.replace(/\s/g, "");

  it("puts the entity in the delete title, the description below, a red OK first", async () => {
    act(() => {
      confirmDelete({ entity: "השיעור", description: "לצמיתות." });
    });
    const buttons = await footerButtons(
      "האם אתה בטוח שברצונך למחוק את השיעור?"
    );
    screen.getByText("לצמיתות.");
    // OK first, then antd's default cancel (its label comes from the locale).
    expect(buttons).toHaveLength(2);
    expect(label(buttons[0])).toBe("כן,מחק");
    expect(buttons[0].className).toContain("ant-btn-dangerous");
  });

  it("uses the remove verb and OK label for verb remove", async () => {
    act(() => {
      confirmDelete({ entity: "הילד", description: "", verb: "remove" });
    });
    const buttons = await footerButtons("האם אתה בטוח שברצונך להסיר את הילד?");
    expect(label(buttons[0])).toBe("כן,הסר");
    expect(buttons[0].className).toContain("ant-btn-dangerous");
  });

  it("calls onOk when OK is clicked", async () => {
    const onOk = vi.fn();
    act(() => {
      confirmDelete({ entity: "התלמיד", description: "תיאור", onOk });
    });
    const [ok] = await footerButtons("תיאור");
    act(() => ok.click());
    await waitFor(() => expect(onOk).toHaveBeenCalled());
  });
});

describe("a static confirm in mobile mode", () => {
  beforeAll(stubMatchMedia);
  afterEach(() => {
    Modal.destroyAll();
    cleanup();
  });

  // Modal.confirm renders outside the React tree, so it never sees the mode:
  // short confirms stay dialogs on a phone, over a sheet or not.
  it("stays a dialog, never a sheet", async () => {
    render(
      <PrimitivesModeProvider mode="mobile">
        <button
          onClick={() =>
            confirmDelete({ entity: "השיעור", description: "לצמיתות." })
          }>
          פתח אישור
        </button>
      </PrimitivesModeProvider>
    );
    act(() => screen.getByText("פתח אישור").click());
    await waitFor(() => screen.getByText("לצמיתות."));
    expect(document.querySelector(".ant-modal-confirm")).not.toBeNull();
    expect(document.querySelector(".ant-drawer")).toBeNull();
  });
});
