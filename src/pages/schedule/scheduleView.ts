import type { UiMode } from "@/services/uiMode";

/** Which view tab of the Schedule page is showing: a student's week, the
 * signed-in staff member's own week (My Schedule), or any staff member's.
 * Not the draft/committed choice (`ScheduleService.resolveScheduleView`). */
export type ScheduleTab = "student" | "mine" | "staff";

export interface ScheduleTabInput {
  platform: UiMode;
  /** The `?view=` URL param, if any. */
  viewParam: string | null;
  /** Class managers (admin/staff/moderator) may enter the staff views. */
  canUseStaffView: boolean;
  /** Class managers with a display name may open My Schedule. */
  canUseMyView: boolean;
  /** Parent or child roles. Staff+parent users keep the parent view
   * (ADR 0004). */
  canPickSchedule: boolean;
  /** The students tab is on offer (`studentsTabAvailable`). */
  canUseStudentsTab: boolean;
}

export type DefaultScheduleTabInput = Pick<
  ScheduleTabInput,
  "platform" | "canUseMyView" | "canPickSchedule" | "canUseStudentsTab"
>;

/** Whether the viewer gets the students tab. Everyone does on desktop (an
 * admin or moderator sees the classes on offer for a grade there). On the
 * phone, someone who picks as a parent or acts as staff has a save target in
 * the student view; an admin or moderator alone has none, so the tab would
 * show rows of classes on offer, not a student's picks, and is left out. */
export function studentsTabAvailable(input: {
  platform: UiMode;
  canPickSchedule: boolean;
  /** Holds the staff role (`roleFlags.isStaff`). */
  isStaff: boolean;
}): boolean {
  const { platform, canPickSchedule, isStaff } = input;
  return platform === "desktop" || canPickSchedule || isStaff;
}

/** The tab shown when the URL names none. Staff on mobile land on My
 * Schedule; everyone else, and desktop, on the student view. Without a
 * students tab (an admin or moderator on the phone) it is My Schedule, or the
 * staff tab when they have no display name. */
export function defaultScheduleTab(
  input: DefaultScheduleTabInput
): ScheduleTab {
  const { platform, canUseMyView, canPickSchedule, canUseStudentsTab } = input;
  if (platform === "mobile" && canUseMyView && !canPickSchedule) return "mine";
  if (canUseStudentsTab) return "student";
  return canUseMyView ? "mine" : "staff";
}

/** The tab to render: the URL param when the role may use it, otherwise the
 * platform default. `?view=student` is explicit, so a staff member on mobile
 * can leave My Schedule for the student picker. */
export function resolveScheduleTab(input: ScheduleTabInput): ScheduleTab {
  const { viewParam, canUseStaffView, canUseMyView, canUseStudentsTab } = input;
  if (viewParam === "student" && canUseStudentsTab) return "student";
  if (canUseStaffView && viewParam === "staff") return "staff";
  if (canUseMyView && viewParam === "mine") return "mine";
  return defaultScheduleTab(input);
}

/** The `?view=` value to write when the user picks `tab`, or null to drop the
 * param. The default tab needs no param; any other tab is named, so on mobile
 * (where staff default to My Schedule) the student view is `?view=student`. */
export function viewParamFor(
  tab: ScheduleTab,
  input: DefaultScheduleTabInput
): ScheduleTab | null {
  return tab === defaultScheduleTab(input) ? null : tab;
}

/** The tabs a viewer may open, in order (RTL: the first is rightmost). Only
 * class managers get more than the student view; My Schedule needs a name;
 * the students tab is left out when `canUseStudentsTab` is false. */
export function scheduleTabs(
  input: Pick<
    ScheduleTabInput,
    "canUseStaffView" | "canUseMyView" | "canUseStudentsTab"
  >
): ScheduleTab[] {
  const { canUseStaffView, canUseMyView, canUseStudentsTab } = input;
  if (!canUseStaffView) return ["student"];
  return [
    ...(canUseStudentsTab ? (["student"] as const) : []),
    ...(canUseMyView ? (["mine"] as const) : []),
    "staff",
  ];
}
