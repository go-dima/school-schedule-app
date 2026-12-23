// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  screen,
  render,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Modal } from "antd";
import i18n from "../utils/i18n";
import { stubMatchMedia } from "../testUtils/antdDom";
import type { Child } from "../types";

const removeChild = vi.fn(async () => {});
const child: Child = {
  id: "child-1",
  firstName: "נועה",
  lastName: "כהן",
  grade: 2,
  groupNumber: null,
  trackNumber: null,
  scope: "prod",
  createdBy: null,
  createdByName: null,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

vi.mock("../contexts/ChildContext", () => ({
  useChildContext: () => ({
    children: [child],
    loading: false,
    error: null,
    createChild: vi.fn(),
    updateChild: vi.fn(),
    removeChild,
  }),
}));
vi.mock("../contexts/AuthContext", () => ({
  useAuth: () => ({ roleFlags: { isAdmin: false } }),
}));
vi.mock("../services/supabase", () => ({ supabase: {} }));

const { ChildManagement } = await import("./ChildManagement");

describe("ChildManagement remove", () => {
  beforeAll(stubMatchMedia);
  afterEach(() => {
    Modal.destroyAll();
    cleanup();
  });

  it("confirms with the remove title and a red 'yes, remove', then removes the child", async () => {
    render(<ChildManagement />);
    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("child.management.removeButton")),
      })
    );
    const title = await screen.findByText(
      i18n.t("common.confirmDelete.title", {
        verb: i18n.t("common.confirmDelete.verb.remove"),
        entity: i18n.t("child.management.deleteEntity"),
      })
    );
    const ok = within(title.closest(".ant-modal") as HTMLElement).getByRole(
      "button",
      { name: i18n.t("common.confirmDelete.ok.remove") }
    );
    expect(ok.className).toContain("ant-btn-dangerous");
    act(() => ok.click());
    await waitFor(() => expect(removeChild).toHaveBeenCalledWith("child-1"));
  });
});
