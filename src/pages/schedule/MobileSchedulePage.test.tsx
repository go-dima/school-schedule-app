// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { UserRole, UserRoleData } from "@/types";
import { getPermissions } from "@/services/permissions";

// Which mobile page a role gets: parents, children and staff+parent users get
// the day view; staff, admin and moderator get the staff page. Each case's
// permissions come from the real builder (`getPermissions`) over real role
// rows. Everything the pages render is mocked to a marker.

const auth = { roles: [] as UserRoleData[] };
vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ permissions: getPermissions(auth.roles) }),
}));
vi.mock("../../contexts/ScheduleCatalogContext", () => ({
  ScheduleCatalogProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("./MobileStaffSchedulePage", () => ({
  default: () => <div data-testid="staff-page" />,
}));
vi.mock("./MobileScheduleView", () => ({
  MobileScheduleView: () => <div data-testid="day-view" />,
}));
vi.mock("./SlotPickerDrawer", () => ({ SlotPickerDrawer: () => null }));
vi.mock("./useChildDayView", () => ({
  useChildDayView: () => ({
    entriesForDay: () => [],
    onSlotTap: undefined,
    pickerProps: {},
  }),
}));
vi.mock("./useChildScheduleController", () => ({
  useChildScheduleController: () => ({
    child: { list: [] },
    view: {},
    catalog: { reload: () => {} },
    selection: { refetch: () => {} },
    overrides: {},
    status: {},
  }),
}));

const { default: MobileSchedulePage } = await import("./MobileSchedulePage");

const rows = (...roles: UserRole[]): UserRoleData[] =>
  roles.map(role => ({
    id: role,
    userId: "u",
    role,
    approved: true,
    createdAt: "",
    updatedAt: "",
  }));

// `canPickSchedule` is parent || child (permissions.ts): any role set that
// holds either lands on the day view, staff-like ones alone on the staff page.
const cases: Array<[string, UserRole[], "day-view" | "staff-page"]> = [
  ["parent", ["parent"], "day-view"],
  ["child", ["child"], "day-view"],
  ["staff+parent", ["staff", "parent"], "day-view"],
  ["admin+parent", ["admin", "parent"], "day-view"],
  ["staff", ["staff"], "staff-page"],
  ["admin", ["admin"], "staff-page"],
  ["moderator", ["moderator"], "staff-page"],
];

describe("MobileSchedulePage", () => {
  afterEach(cleanup);

  it.each(cases)("%s gets the %s", (_label, roles, expected) => {
    auth.roles = rows(...roles);
    render(<MobileSchedulePage />);
    expect(screen.getByTestId(expected)).toBeTruthy();
    expect(
      screen.queryByTestId(expected === "day-view" ? "staff-page" : "day-view")
    ).toBeNull();
  });
});
