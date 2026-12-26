// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// Which mobile page a role gets: parents, children and staff+parent users get
// the day view; staff, admin and moderator get the staff page. Everything the
// pages render is mocked to a marker.

const auth = { canPickSchedule: true };
vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ permissions: auth }),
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

// `canPickSchedule` is parent || child (permissions.ts), so a parent, a child
// and a staff+parent user all arrive here with it true; staff, admin and
// moderator (alone) with it false.
const cases: Array<[string, boolean, "day-view" | "staff-page"]> = [
  ["parent", true, "day-view"],
  ["child", true, "day-view"],
  ["staff+parent", true, "day-view"],
  ["staff", false, "staff-page"],
  ["admin", false, "staff-page"],
  ["moderator", false, "staff-page"],
];

describe("MobileSchedulePage", () => {
  afterEach(cleanup);

  it.each(cases)("%s gets the %s", (_role, canPickSchedule, expected) => {
    auth.canPickSchedule = canPickSchedule;
    render(<MobileSchedulePage />);
    expect(screen.getByTestId(expected)).toBeTruthy();
    expect(
      screen.queryByTestId(expected === "day-view" ? "staff-page" : "day-view")
    ).toBeNull();
  });
});
