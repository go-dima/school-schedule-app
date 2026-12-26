// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import {
  MemoryRouter,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const STAFF_ID = "0b1f6b7e-3a52-4b9e-9d0a-1c2d3e4f5a6b";

const auth = {
  user: { id: "me-1", displayName: "מירב אלון" } as {
    id: string;
    displayName?: string;
  },
  canManageClasses: true,
  canPickSchedule: false,
  isStaff: true,
  role: "staff",
};

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({
    user: auth.user,
    currentRole: { role: auth.role },
    roleFlags: { isStaff: auth.isStaff },
    permissions: {
      canManageClasses: auth.canManageClasses,
      canPickSchedule: auth.canPickSchedule,
    },
  }),
}));

const trackWithActor = vi.fn();
vi.mock("../../utils/analytics", async importOriginal => ({
  ...(await importOriginal<typeof import("../../utils/analytics")>()),
  trackWithActor: (...args: unknown[]) => trackWithActor(...args),
}));

const { AnalyticsEvent } = await import("../../utils/analytics");
const { useScheduleViewTab } = await import("./useScheduleViewTab");

// The hook's result and the URL it writes, side by side.
const render = (
  platform: "desktop" | "mobile",
  url = "/schedule",
  history: string[] = []
) =>
  renderHook(
    () => ({
      tab: useScheduleViewTab({ platform }),
      search: useLocation().search,
      pathname: useLocation().pathname,
      navigate: useNavigate(),
      navigationType: useNavigationType(),
    }),
    {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={[...history, url]}>
          {children}
        </MemoryRouter>
      ),
    }
  ).result;

describe("useScheduleViewTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.user = { id: "me-1", displayName: "מירב אלון" };
    auth.canManageClasses = true;
    auth.canPickSchedule = false;
    auth.isStaff = true;
    auth.role = "staff";
  });

  it("lands on the students tab on desktop", () => {
    const { tab } = render("desktop").current;
    expect(tab.tab).toBe("student");
    expect(tab.tabs).toEqual(["student", "mine", "staff"]);
    expect(tab.isStaffView).toBe(false);
  });

  it("lands staff on My Schedule on mobile", () => {
    const { tab } = render("mobile").current;
    expect(tab.tab).toBe("mine");
    expect(tab.isMyView).toBe(true);
    expect(tab.isStaffView).toBe(true);
    expect(tab.staffKey).toEqual({ kind: "user", id: "me-1" });
  });

  it("lands on the students tab on mobile without a display name", () => {
    auth.user = { id: "me-1" };
    const { tab } = render("mobile").current;
    expect(tab.tab).toBe("student");
    expect(tab.tabs).toEqual(["student", "staff"]);
  });

  describe("an admin or moderator without the staff role", () => {
    beforeEach(() => {
      auth.isStaff = false;
      auth.role = "admin";
    });

    it("has no students tab on mobile and lands on My Schedule", () => {
      const { tab } = render("mobile").current;
      expect(tab.tabs).toEqual(["mine", "staff"]);
      expect(tab.tab).toBe("mine");
    });

    it("cannot reach the students tab with ?view=student on mobile", () => {
      const { tab } = render("mobile", "/schedule?view=student").current;
      expect(tab.tab).toBe("mine");
    });

    it("has only the staff tab on mobile without a display name", () => {
      auth.user = { id: "me-1" };
      const { tab } = render("mobile").current;
      expect(tab.tabs).toEqual(["staff"]);
      expect(tab.tab).toBe("staff");
      expect(tab.isStaffTab).toBe(true);
    });

    it("keeps all three tabs on desktop", () => {
      const { tab } = render("desktop").current;
      expect(tab.tabs).toEqual(["student", "mine", "staff"]);
      expect(tab.tab).toBe("student");
    });

    it("an admin who also holds the staff role keeps the students tab", () => {
      auth.isStaff = true;
      const { tab } = render("mobile").current;
      expect(tab.tabs).toEqual(["student", "mine", "staff"]);
    });
  });

  it("keeps the students tab for staff+parent on mobile", () => {
    auth.canPickSchedule = true;
    const { tab } = render("mobile").current;
    expect(tab.tabs).toEqual(["student", "mine", "staff"]);
  });

  it("reads ?view=staff&selected= into the staff key", () => {
    const { tab } = render(
      "desktop",
      `/schedule?view=staff&selected=${STAFF_ID}`
    ).current;
    expect(tab.tab).toBe("staff");
    expect(tab.isStaffTab).toBe(true);
    expect(tab.selectedStaffParam).toBe(STAFF_ID);
    expect(tab.staffKey).toEqual({ kind: "user", id: STAFF_ID });
  });

  it("reads a name in ?selected= as a name key", () => {
    const { tab } = render(
      "desktop",
      "/schedule?view=staff&selected=עידו"
    ).current;
    expect(tab.staffKey).toEqual({ kind: "name", name: "עידו" });
  });

  it("ignores ?selected= outside the staff tab", () => {
    const { tab } = render("desktop", `/schedule?selected=${STAFF_ID}`).current;
    expect(tab.selectedStaffParam).toBeUndefined();
    expect(tab.staffKey).toBeUndefined();
  });

  it("ignores ?view=mine without a display name", () => {
    auth.user = { id: "me-1" };
    const { tab } = render("desktop", "/schedule?view=mine").current;
    expect(tab.tab).toBe("student");
  });

  it("ignores ?view=staff for someone who cannot manage classes", () => {
    auth.canManageClasses = false;
    auth.canPickSchedule = true;
    const { tab } = render("desktop", "/schedule?view=staff").current;
    expect(tab.tab).toBe("student");
    expect(tab.tabs).toEqual(["student"]);
  });

  it("setTab writes the view and drops ?selected= off the staff tab", () => {
    const result = render(
      "desktop",
      `/schedule?view=staff&selected=${STAFF_ID}`
    );
    act(() => result.current.tab.setTab("mine"));
    expect(result.current.search).toBe("?view=mine");
    act(() => result.current.tab.setTab("staff"));
    expect(result.current.search).toBe("?view=staff");
  });

  it("setTab('student') on desktop drops the view param", () => {
    const result = render("desktop", "/schedule?view=staff");
    act(() => result.current.tab.setTab("student"));
    expect(result.current.search).toBe("");
  });

  it("setTab('student') on mobile names the view, so it beats My Schedule", () => {
    const result = render("mobile");
    act(() => result.current.tab.setTab("student"));
    expect(result.current.search).toBe("?view=student");
    expect(result.current.tab.tab).toBe("student");
  });

  it("setTab('mine') on mobile drops view and selected", () => {
    const result = render(
      "mobile",
      `/schedule?view=staff&selected=${STAFF_ID}`
    );
    act(() => result.current.tab.setTab("mine"));
    expect(result.current.search).toBe("");
  });

  it("selectStaff writes and clears ?selected=", () => {
    const result = render("desktop", "/schedule?view=staff");
    act(() => result.current.tab.selectStaff(STAFF_ID));
    expect(result.current.search).toBe(`?view=staff&selected=${STAFF_ID}`);
    act(() => result.current.tab.selectStaff(undefined));
    expect(result.current.search).toBe("?view=staff");
  });

  it("tracks the tab switch and a picked staff member with the role", () => {
    const result = render("desktop", "/schedule?view=staff");
    act(() => result.current.tab.setTab("mine"));
    expect(trackWithActor).toHaveBeenCalledWith(
      AnalyticsEvent.StaffViewToggled,
      "staff",
      { view: "mine" }
    );
    act(() => result.current.tab.selectStaff(STAFF_ID));
    expect(trackWithActor).toHaveBeenCalledWith(
      AnalyticsEvent.StaffViewStaffSelected,
      "staff"
    );
  });

  it("does not track a cleared staff pick", () => {
    const result = render(
      "desktop",
      `/schedule?view=staff&selected=${STAFF_ID}`
    );
    act(() => result.current.tab.selectStaff(undefined));
    expect(trackWithActor).not.toHaveBeenCalled();
  });

  // The URL state is a view, not a step: switching tabs or picking a member
  // replaces the entry, so Back leaves the page instead of walking tabs.
  it("setTab and selectStaff replace the history entry, never push", () => {
    const result = render("desktop", "/schedule?view=staff", ["/elsewhere"]);
    act(() => result.current.tab.setTab("mine"));
    expect(result.current.navigationType).toBe("REPLACE");
    act(() => result.current.tab.selectStaff(STAFF_ID));
    expect(result.current.navigationType).toBe("REPLACE");
    // One Back leaves the page: no entry was added for the tab or the pick.
    act(() => result.current.navigate(-1));
    expect(result.current.pathname).toBe("/elsewhere");
  });
});
