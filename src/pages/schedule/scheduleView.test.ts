import { describe, expect, it } from "vitest";
import {
  resolveScheduleTab,
  scheduleTabs,
  studentsTabAvailable,
  viewParamFor,
} from "./scheduleView";
import type { ScheduleTab, ScheduleTabInput } from "./scheduleView";

type Role =
  | "staff"
  | "staff, no name"
  | "staff+parent"
  | "admin or moderator"
  | "admin or moderator, no name"
  | "parent"
  | "child";
type Platform = ScheduleTabInput["platform"];
/** `?view=` values: none, each tab, and one the page does not know. */
type Param = "none" | "student" | "mine" | "staff" | "unknown";

/** What the permissions say about a role; `canUseStudentsTab` follows from
 * these and the platform (`studentsTabAvailable`). */
type RoleInput = Pick<
  ScheduleTabInput,
  "canUseStaffView" | "canUseMyView" | "canPickSchedule"
> & { isStaff: boolean };

const ROLES: Record<Role, RoleInput> = {
  staff: {
    canUseStaffView: true,
    canUseMyView: true,
    canPickSchedule: false,
    isStaff: true,
  },
  "staff, no name": {
    canUseStaffView: true,
    canUseMyView: false,
    canPickSchedule: false,
    isStaff: true,
  },
  "staff+parent": {
    canUseStaffView: true,
    canUseMyView: true,
    canPickSchedule: true,
    isStaff: true,
  },
  // Class managers without the staff role: no save target in the student
  // view, so no students tab on the phone.
  "admin or moderator": {
    canUseStaffView: true,
    canUseMyView: true,
    canPickSchedule: false,
    isStaff: false,
  },
  "admin or moderator, no name": {
    canUseStaffView: true,
    canUseMyView: false,
    canPickSchedule: false,
    isStaff: false,
  },
  parent: {
    canUseStaffView: false,
    canUseMyView: false,
    canPickSchedule: true,
    isStaff: false,
  },
  child: {
    canUseStaffView: false,
    canUseMyView: false,
    canPickSchedule: true,
    isStaff: false,
  },
};

/** The tab input for a role on a platform, as `useScheduleViewTab` builds it. */
const inputFor = (role: Role, platform: Platform) => {
  const { isStaff, ...permissions } = ROLES[role];
  return {
    ...permissions,
    canUseStudentsTab: studentsTabAvailable({
      platform,
      canPickSchedule: permissions.canPickSchedule,
      isStaff,
    }),
  };
};

const PARAM_VALUE: Record<Param, string | null> = {
  none: null,
  student: "student",
  mine: "mine",
  staff: "staff",
  unknown: "bogus",
};

const ALL_STUDENT: Record<Param, ScheduleTab> = {
  none: "student",
  student: "student",
  mine: "student",
  staff: "student",
  unknown: "student",
};

/** Expected tab for every role x platform x param. */
const RESOLVED: Record<Role, Record<Platform, Record<Param, ScheduleTab>>> = {
  staff: {
    mobile: {
      none: "mine",
      student: "student",
      mine: "mine",
      staff: "staff",
      unknown: "mine",
    },
    desktop: {
      none: "student",
      student: "student",
      mine: "mine",
      staff: "staff",
      unknown: "student",
    },
  },
  "staff, no name": {
    mobile: {
      none: "student",
      student: "student",
      mine: "student",
      staff: "staff",
      unknown: "student",
    },
    desktop: {
      none: "student",
      student: "student",
      mine: "student",
      staff: "staff",
      unknown: "student",
    },
  },
  // Keeps the parent view by default on both platforms (ADR 0004).
  "staff+parent": {
    mobile: {
      none: "student",
      student: "student",
      mine: "mine",
      staff: "staff",
      unknown: "student",
    },
    desktop: {
      none: "student",
      student: "student",
      mine: "mine",
      staff: "staff",
      unknown: "student",
    },
  },
  // No students tab on the phone: the URL cannot bring it back; on desktop
  // they have it, as staff do.
  "admin or moderator": {
    mobile: {
      none: "mine",
      student: "mine",
      mine: "mine",
      staff: "staff",
      unknown: "mine",
    },
    desktop: {
      none: "student",
      student: "student",
      mine: "mine",
      staff: "staff",
      unknown: "student",
    },
  },
  "admin or moderator, no name": {
    mobile: {
      none: "staff",
      student: "staff",
      mine: "staff",
      staff: "staff",
      unknown: "staff",
    },
    desktop: {
      none: "student",
      student: "student",
      mine: "student",
      staff: "staff",
      unknown: "student",
    },
  },
  parent: { mobile: ALL_STUDENT, desktop: ALL_STUDENT },
  child: { mobile: ALL_STUDENT, desktop: ALL_STUDENT },
};

/** Expected `?view=` write (null = drop it) for every role x platform x tab. */
const NO_PARAM_FOR_STUDENT: Record<ScheduleTab, ScheduleTab | null> = {
  student: null,
  mine: "mine",
  staff: "staff",
};
// A tab a role cannot open has no entry.
const WRITTEN: Record<
  Role,
  Record<Platform, Partial<Record<ScheduleTab, ScheduleTab | null>>>
> = {
  staff: {
    mobile: { student: "student", mine: null, staff: "staff" },
    desktop: NO_PARAM_FOR_STUDENT,
  },
  "staff, no name": {
    mobile: NO_PARAM_FOR_STUDENT,
    desktop: NO_PARAM_FOR_STUDENT,
  },
  "staff+parent": {
    mobile: NO_PARAM_FOR_STUDENT,
    desktop: NO_PARAM_FOR_STUDENT,
  },
  "admin or moderator": {
    mobile: { mine: null, staff: "staff" },
    desktop: NO_PARAM_FOR_STUDENT,
  },
  "admin or moderator, no name": {
    mobile: { staff: null },
    desktop: NO_PARAM_FOR_STUDENT,
  },
  parent: { mobile: NO_PARAM_FOR_STUDENT, desktop: NO_PARAM_FOR_STUDENT },
  child: { mobile: NO_PARAM_FOR_STUDENT, desktop: NO_PARAM_FOR_STUDENT },
};

const entries = <K extends string, V>(r: Partial<Record<K, V>>) =>
  Object.entries(r) as [K, V][];

const RESOLVE_CASES = entries(RESOLVED).flatMap(([role, byPlatform]) =>
  entries(byPlatform).flatMap(([platform, byParam]) =>
    entries(byParam).map(
      ([param, expected]) => [role, platform, param, expected] as const
    )
  )
);

const WRITE_CASES = entries(WRITTEN).flatMap(([role, byPlatform]) =>
  entries(byPlatform).flatMap(([platform, byTab]) =>
    entries(byTab).map(
      ([tab, expected]) => [role, platform, tab, expected] as const
    )
  )
);

describe("resolveScheduleTab", () => {
  it("covers the full role x platform x param matrix", () => {
    expect(RESOLVE_CASES).toHaveLength(7 * 2 * 5);
  });

  it.each(RESOLVE_CASES)(
    "%s on %s with view=%s -> %s",
    (role, platform, param, expected) => {
      expect(
        resolveScheduleTab({
          platform,
          viewParam: PARAM_VALUE[param],
          ...inputFor(role, platform),
        })
      ).toBe(expected);
    }
  );
});

describe("viewParamFor", () => {
  it("covers the full role x platform x tab matrix", () => {
    // 7 roles x 2 platforms x 3 tabs, less the tabs a role cannot open on
    // the phone (students for an admin or moderator: 2 more tabs).
    expect(WRITE_CASES).toHaveLength(7 * 2 * 3 - 1 - 2);
  });

  it.each(WRITE_CASES)(
    "%s on %s picking %s writes view=%s",
    (role, platform, tab, expected) => {
      expect(viewParamFor(tab, { platform, ...inputFor(role, platform) })).toBe(
        expected
      );
    }
  );
});

// The tab list the Schedule page offers, in on-screen order for RTL (first =
// rightmost). The same list SchedulePage built inline before it was moved.
describe("scheduleTabs", () => {
  const tabsFor = (role: Role, platform: Platform = "desktop") => {
    const { canUseStaffView, canUseMyView, canUseStudentsTab } = inputFor(
      role,
      platform
    );
    return scheduleTabs({ canUseStaffView, canUseMyView, canUseStudentsTab });
  };

  it("gives staff students, my schedule, staff", () => {
    expect(tabsFor("staff")).toEqual(["student", "mine", "staff"]);
    expect(tabsFor("staff", "mobile")).toEqual(["student", "mine", "staff"]);
  });

  it("leaves out my schedule without a display name", () => {
    expect(tabsFor("staff, no name")).toEqual(["student", "staff"]);
    expect(tabsFor("staff, no name", "mobile")).toEqual(["student", "staff"]);
  });

  it("gives a staff+parent user the staff tabs (the parent view is chosen elsewhere)", () => {
    expect(tabsFor("staff+parent")).toEqual(["student", "mine", "staff"]);
    expect(tabsFor("staff+parent", "mobile")).toEqual([
      "student",
      "mine",
      "staff",
    ]);
  });

  it("gives parents and children only the student tab", () => {
    expect(tabsFor("parent")).toEqual(["student"]);
    expect(tabsFor("child")).toEqual(["student"]);
    expect(tabsFor("parent", "mobile")).toEqual(["student"]);
  });

  it("gives an admin or moderator no students tab on the phone, all three on desktop", () => {
    expect(tabsFor("admin or moderator", "mobile")).toEqual(["mine", "staff"]);
    expect(tabsFor("admin or moderator", "desktop")).toEqual([
      "student",
      "mine",
      "staff",
    ]);
  });

  it("gives an admin or moderator without a name only the staff tab on the phone", () => {
    expect(tabsFor("admin or moderator, no name", "mobile")).toEqual(["staff"]);
    expect(tabsFor("admin or moderator, no name", "desktop")).toEqual([
      "student",
      "staff",
    ]);
  });
});

// Who has a save target in the student view (`ScheduleService.
// actsAsStaffInStudentView`) or picks as a parent keeps the students tab on
// the phone; an admin or moderator alone has none, and the tab would be rows
// of classes on offer, not a student's picks.
describe("studentsTabAvailable", () => {
  const roles = Object.keys(ROLES) as Role[];
  const available = (role: Role, platform: Platform) => {
    const { isStaff, canPickSchedule } = ROLES[role];
    return studentsTabAvailable({ platform, canPickSchedule, isStaff });
  };

  it.each([
    ["staff", true],
    ["staff, no name", true],
    ["staff+parent", true],
    ["parent", true],
    ["child", true],
    ["admin or moderator", false],
    ["admin or moderator, no name", false],
  ] as [Role, boolean][])("on the phone, %s: %s", (role, expected) => {
    expect(available(role, "mobile")).toBe(expected);
  });

  it.each(roles)("on desktop, %s has it", role => {
    expect(available(role, "desktop")).toBe(true);
  });

  it("is true for an admin who also holds the staff role", () => {
    expect(
      studentsTabAvailable({
        platform: "mobile",
        canPickSchedule: false,
        isStaff: true,
      })
    ).toBe(true);
  });
});
