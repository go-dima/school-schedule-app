// @vitest-environment jsdom
import { act, cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Modal } from "antd";
import "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import { confirmDanger } from "./modalFooter";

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
