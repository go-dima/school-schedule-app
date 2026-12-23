// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ConfigProvider } from "@/primitives";
import type { PendingApproval } from "@/types";
import i18n from "../../utils/i18n";
import { stubMatchMedia } from "../../testUtils/antdDom";

const approval = (role: PendingApproval["role"]): PendingApproval => ({
  id: `approval-${role}`,
  userId: `user-${role}`,
  role,
  approved: false,
  createdAt: "2026-10-01T08:00:00Z",
  updatedAt: "2026-10-01T08:00:00Z",
  user: {
    id: `user-${role}`,
    email: `${role}@example.com`,
    createdAt: "2026-10-01T08:00:00Z",
    updatedAt: "2026-10-01T08:00:00Z",
  },
});

vi.mock("@/services/api", () => ({
  usersApi: {
    getPendingApprovalsWithUsers: () =>
      Promise.resolve([approval("parent"), approval("staff")]),
  },
  childrenApi: { getUnlinkedChildren: () => Promise.resolve([]) },
}));
vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ permissions: { canApproveSignups: true } }),
}));
vi.mock("../../utils/env", () => ({ isTestScopeEnabled: () => false }));
vi.mock("../../utils/analytics", () => ({
  AnalyticsEvent: {},
  trackEvent: vi.fn(),
}));

const { default: PendingApprovalsPage } = await import(
  "./PendingApprovalsPage"
);

const approveButton = (rowKey: string) =>
  document.querySelector(
    `.ant-table-row[data-row-key="${rowKey}"] button`
  ) as HTMLElement;
const selectedRole = () =>
  document.querySelector(".app-modal .ant-select-selection-item")?.textContent;

afterEach(cleanup);

describe("PendingApprovalsPage approve modal", () => {
  beforeAll(stubMatchMedia);

  it("is an AppModal whose form starts from each request's role", async () => {
    const errors = vi.spyOn(console, "error");
    // No motion: jsdom never ends the close animation that unmounts the
    // modal content.
    render(
      <ConfigProvider theme={{ token: { motion: false } }}>
        <PendingApprovalsPage />
      </ConfigProvider>
    );
    await waitFor(() => expect(approveButton("approval-parent")).toBeTruthy());

    fireEvent.click(approveButton("approval-parent"));
    await waitFor(() => expect(selectedRole()).toBe(i18n.t("roles.parent")));

    // Hidden: AppModal unmounts the form, so the next open mounts a new one.
    fireEvent.click(document.querySelector(".ant-modal-close") as HTMLElement);
    await waitFor(() =>
      expect(document.querySelector(".app-modal form")).toBeNull()
    );

    fireEvent.click(approveButton("approval-staff"));
    await waitFor(() => expect(selectedRole()).toBe(i18n.t("roles.staff")));

    expect(
      screen.getByText(i18n.t("pendingApprovals.modal.title"))
    ).toBeTruthy();
    expect(
      errors.mock.calls.some(call => String(call[0]).includes("useForm"))
    ).toBe(false);
    errors.mockRestore();
  });
});

describe("PendingApprovalsPage header", () => {
  beforeAll(stubMatchMedia);

  it("has the refresh action but no title of its own (the shell's)", async () => {
    render(<PendingApprovalsPage />);
    await waitFor(() => expect(approveButton("approval-parent")).toBeTruthy());
    expect(
      document.querySelector(".pending-approvals-actions button")
    ).toBeTruthy();
    expect(
      screen.queryByText(i18n.t("navigation.pendingApprovals"))
    ).toBeNull();
    expect(document.querySelector("h2")).toBeNull();
  });
});
