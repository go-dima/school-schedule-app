import type { UiMode } from "@/services/uiMode";

/** Which controls the Schedule page offers on a platform. One object per
 * platform, the same for every role; role permissions still apply on top
 * (a control shows only if the role allows it too). */
export interface ScheduleCapabilities {
  /** The draft/committed toggle. */
  canChooseDraft: boolean;
  /** The student / my schedule / staff view tabs. */
  canPickView: boolean;
  canRefresh: boolean;
  canPrint: boolean;
  canAddChild: boolean;
  /** Tapping a lesson row opens the class-selection sheet (mobile). */
  canPickClasses: boolean;
  /** The "committed view is read only" notice. */
  showReadOnlyNotice: boolean;
}

const DESKTOP: ScheduleCapabilities = {
  canChooseDraft: true,
  canPickView: true,
  canRefresh: true,
  canPrint: true,
  canAddChild: true,
  // The desktop grid opens its own drawer; this flag is for the day list.
  canPickClasses: true,
  showReadOnlyNotice: true,
};

// Mobile: the day view. Parents and children switch between their draft and
// the committed schedule and pick classes in a sheet; staff pick for a student.
// The roles still decide who may (a parent cannot edit the committed view).
// The view tabs stay for class managers: they open on My Schedule and the
// student picker is one tap away. No print, refresh button, add-child or
// read-only notice here: the toggle already says the committed view is read
// only.
const MOBILE: ScheduleCapabilities = {
  canChooseDraft: true,
  canPickView: true,
  canRefresh: false,
  canPrint: false,
  canAddChild: false,
  canPickClasses: true,
  showReadOnlyNotice: false,
};

export function scheduleCapabilities(platform: UiMode): ScheduleCapabilities {
  return platform === "mobile" ? MOBILE : DESKTOP;
}
