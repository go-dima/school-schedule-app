// @vitest-environment jsdom
import type { ReactNode } from "react";
import { cleanup, render, renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../utils/i18n";
import { PendingApprovalsCountContext } from "../contexts/PendingApprovalsCountContextObject";
import { ROUTES } from "../routes/paths";
import { usePageInfo } from "./usePageInfo";
import { useNavItems } from "./useNavItems";

vi.mock("../contexts/AuthContext", () => ({
  useAuth: () => ({
    roleFlags: { isAdmin: true },
    permissions: {
      canManageClasses: true,
      canManageRoster: true,
      canApproveSignups: true,
    },
  }),
}));

const wrapperAt =
  (path: string, count: number) =>
  ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>
      <PendingApprovalsCountContext.Provider
        value={{ count, setCount: () => {} }}>
        {children}
      </PendingApprovalsCountContext.Provider>
    </MemoryRouter>
  );

describe("usePageInfo", () => {
  afterEach(cleanup);

  it("gives the Pending Approvals page the shared count", () => {
    const { result } = renderHook(() => usePageInfo(), {
      wrapper: wrapperAt(ROUTES.USER_MANAGEMENT_PENDING_APPROVALS, 4),
    });
    expect(result.current.count).toBe(4);
  });

  it("gives other pages no count", () => {
    const { result } = renderHook(() => usePageInfo(), {
      wrapper: wrapperAt(ROUTES.SCHEDULE, 4),
    });
    expect(result.current.count).toBeUndefined();
  });
});

describe("useNavItems", () => {
  afterEach(cleanup);

  const pendingIcon = (count: number) => {
    const { result } = renderHook(() => useNavItems(), {
      wrapper: wrapperAt(ROUTES.SCHEDULE, count),
    });
    const items = result.current as any[];
    const userManagement = items.find(item => item?.children);
    const pending = userManagement.children.find(
      (item: any) => item.key === ROUTES.USER_MANAGEMENT_PENDING_APPROVALS
    );
    return render(<>{pending.icon}</>).container;
  };

  it("shows the count badge in the Pending Approvals icon slot", () => {
    const icon = pendingIcon(2);
    expect(icon.querySelector(".ant-badge-count-sm")?.textContent).toBe("2");
    expect(icon.querySelector(".anticon-check-circle")).toBeNull();
  });

  it("shows the check icon at 0", () => {
    const icon = pendingIcon(0);
    expect(icon.querySelector(".anticon-check-circle")).toBeTruthy();
    expect(icon.querySelector(".ant-badge")).toBeNull();
  });
});
