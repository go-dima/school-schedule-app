// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Modal } from "antd";
import "../../utils/i18n";
import { stubMatchMedia } from "../../testUtils/antdDom";
import type { PendingApproval } from "../../types";
import { PendingApprovalCard } from "./PendingApprovalCard";

const approval: PendingApproval = {
  id: "a1",
  userId: "u1",
  role: "parent",
  approved: false,
  createdAt: "2026-10-01T08:15:00Z",
  updatedAt: "2026-10-01T08:15:00Z",
  user: {
    id: "u1",
    email: "a@example.com",
    firstName: "דנה",
    lastName: "לוי",
    createdAt: "2026-10-01T08:15:00Z",
    updatedAt: "2026-10-01T08:15:00Z",
  },
};

describe("PendingApprovalCard reject", () => {
  beforeAll(stubMatchMedia);
  afterEach(() => {
    Modal.destroyAll();
    cleanup();
  });

  it("confirms in a modal: red reject first (rightmost), then cancel", async () => {
    const onReject = vi.fn();
    render(
      <PendingApprovalCard
        approval={approval}
        busy={false}
        onApprove={() => {}}
        onReject={onReject}
      />
    );
    // The reject action is the card's last button.
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => screen.getByText("דחיית בקשה"));
    const footer = document.querySelector(".ant-modal .form-footer")!;
    const [ok, cancel] = Array.from(footer.querySelectorAll("button"));
    expect(ok.textContent?.replace(/\s/g, "")).toBe("דחה");
    expect(ok.className).toContain("ant-btn-dangerous");
    expect(cancel).toBeDefined();
    expect(onReject).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(ok);
    });
    expect(onReject).toHaveBeenCalledWith(approval);
  });
});
