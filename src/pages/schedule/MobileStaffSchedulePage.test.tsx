// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { UserRole, UserRoleData } from "@/types";
import { getPermissions } from "@/services/permissions";
import { getRoleFlags } from "@/services/roleFlags";

// Whether the students tab says "classes on offer, not the student's picks":
// only for roles with no save target (`useStaffStudentPicker().active` false).
// The role flags and permissions come from the real builders; the real picker
// hook decides; the view is a marker that prints the prop it was given.

const auth = { roles: [] as UserRoleData[] };

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({
    roleFlags: getRoleFlags(auth.roles),
    permissions: getPermissions(auth.roles),
  }),
}));
vi.mock("../../contexts/AllChildrenContext", () => ({
  useAllChildrenContext: () => ({
    children: [],
    loading: false,
    selectedChild: undefined,
    setSelectedChild: () => {},
    updateChild: () => {},
  }),
}));
vi.mock("../../contexts/ScheduleCatalogContext", () => ({
  ScheduleCatalogProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("../../hooks/useStaffSchedule", () => ({
  useStaffSchedule: () => ({
    staff: [],
    staffLoading: false,
    view: {},
    loading: false,
    error: null,
    refetch: () => {},
  }),
}));
vi.mock("./useScheduleViewTab", () => ({
  useScheduleViewTab: () => ({
    tab: "student",
    tabs: ["student", "staff"],
    isStaffTab: false,
    isStaffView: false,
    selectedStaffParam: undefined,
    staffKey: undefined,
    setTab: () => {},
    selectStaff: () => {},
  }),
}));
vi.mock("./useChildDayView", () => ({
  useChildDayView: () => ({
    entriesForDay: () => [],
    onSlotTap: undefined,
    pickerProps: {},
  }),
}));
vi.mock("./SlotPickerDrawer", () => ({ SlotPickerDrawer: () => null }));
vi.mock("./MobileStaffScheduleView", () => ({
  MobileStaffScheduleView: (props: { students: { offerOnly?: boolean } }) => (
    <div data-testid="view" data-offer-only={!!props.students.offerOnly} />
  ),
}));
vi.mock("./useChildScheduleController", async () => {
  const { useStaffStudentPicker } = await import("./useStaffStudentPicker");
  return {
    useChildScheduleController: () => ({
      staffStudent: useStaffStudentPicker({ setGrade: () => {} }),
      view: {},
      catalog: { reload: () => {} },
      selection: { refetch: () => {} },
      overrides: {},
      status: {},
    }),
  };
});

const { default: MobileStaffSchedulePage } = await import(
  "./MobileStaffSchedulePage"
);

const rows = (...roles: UserRole[]): UserRoleData[] =>
  roles.map(role => ({
    id: role,
    userId: "u",
    role,
    approved: true,
    createdAt: "",
    updatedAt: "",
  }));

describe("MobileStaffSchedulePage students tab notice", () => {
  afterEach(cleanup);

  it.each([
    ["staff", ["staff"], false],
    ["admin alone", ["admin"], true],
    ["moderator alone", ["moderator"], true],
    ["admin who also holds staff", ["admin", "staff"], false],
  ] as Array<[string, UserRole[], boolean]>)(
    "%s: offerOnly is %s",
    (_label, roles, offerOnly) => {
      auth.roles = rows(...roles);
      render(<MobileStaffSchedulePage />);
      expect(screen.getByTestId("view").dataset.offerOnly).toBe(
        String(offerOnly)
      );
    }
  );
});
