// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { UserRole, UserRoleData } from "@/types";
import { getPermissions } from "@/services/permissions";
import { getRoleFlags } from "@/services/roleFlags";

// Which tabs each role sees on the phone (`useScheduleViewTab` with the real
// role flags and permissions builders), and that the students tab never needs
// a "classes on offer" notice: an admin or moderator alone has no students
// tab. The view is a marker that prints the props it was given.

const auth = { roles: [] as UserRoleData[] };

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "me-1", displayName: "מירב אלון" },
    currentRole: { role: auth.roles[0]?.role },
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
vi.mock("./useChildDayView", () => ({
  useChildDayView: () => ({
    entriesForDay: () => [],
    onSlotTap: undefined,
    pickerProps: {},
  }),
}));
vi.mock("./SlotPickerDrawer", () => ({ SlotPickerDrawer: () => null }));
vi.mock("./MobileStaffScheduleView", () => ({
  MobileStaffScheduleView: (props: {
    tabs: string[];
    tab: string;
    students: object;
  }) => (
    <div
      data-testid="view"
      data-tabs={props.tabs.join(",")}
      data-tab={props.tab}
      data-has-offer-only={"offerOnly" in props.students}
    />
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

describe("MobileStaffSchedulePage tabs per role", () => {
  afterEach(cleanup);

  const renderPage = (roles: UserRole[]) => {
    auth.roles = rows(...roles);
    render(
      <MemoryRouter>
        <MobileStaffSchedulePage />
      </MemoryRouter>
    );
    return screen.getByTestId("view").dataset;
  };

  it.each([
    ["staff", ["staff"], "student,mine,staff", "mine"],
    [
      "admin who also holds staff",
      ["admin", "staff"],
      "student,mine,staff",
      "mine",
    ],
    ["admin alone", ["admin"], "mine,staff", "mine"],
    ["moderator alone", ["moderator"], "mine,staff", "mine"],
  ] as Array<[string, UserRole[], string, string]>)(
    "%s sees the tabs %s",
    (_label, roles, tabs, tab) => {
      const data = renderPage(roles);
      expect(data.tabs).toBe(tabs);
      expect(data.tab).toBe(tab);
    }
  );

  it("gives the view no offer-only notice for any role", () => {
    expect(renderPage(["admin"]).hasOfferOnly).toBe("false");
    cleanup();
    expect(renderPage(["staff"]).hasOfferOnly).toBe("false");
  });
});
