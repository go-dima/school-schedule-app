import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import type { UiMode } from "@/services/uiMode";
import type { StaffKey } from "@/types";
import { parseStaffKey } from "../../utils/staffKey";
import { trackWithActor, AnalyticsEvent } from "../../utils/analytics";
import {
  resolveScheduleTab,
  scheduleTabs,
  studentsTabAvailable,
  viewParamFor,
  type ScheduleTab,
} from "./scheduleView";

// Which tab of the Schedule page shows, kept in the URL so it survives
// refresh and can be linked, for the desktop page and the mobile staff view:
// - `?view=staff&selected=<user id | name>`: any staff member (צוות tab)
// - `?view=mine`: the signed-in staff member's own week (המערכת שלי tab),
//   offered only once they have a display name
// Only class managers (admin/staff/moderator) may enter either; the param
// is ignored for everyone else.
export function useScheduleViewTab({ platform }: { platform: UiMode }) {
  const { user, currentRole, roleFlags, permissions } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const canUseStaffView = permissions.canManageClasses;
  const canUseMyView = canUseStaffView && !!user?.displayName;
  // An admin or moderator alone has no students tab on the phone.
  const canUseStudentsTab = studentsTabAvailable({
    platform,
    canPickSchedule: permissions.canPickSchedule,
    isStaff: roleFlags.isStaff,
  });
  const viewParam = searchParams.get("view");
  // Staff on mobile land on My Schedule when the URL names no view.
  const tab = resolveScheduleTab({
    platform,
    viewParam,
    canUseStaffView,
    canUseMyView,
    canPickSchedule: permissions.canPickSchedule,
    canUseStudentsTab,
  });
  const isStaffTab = tab === "staff";
  const isMyView = tab === "mine";
  // Either tab shows one staff member's read-only week.
  const isStaffView = isStaffTab || isMyView;
  const selectedStaffParam = isStaffTab
    ? searchParams.get("selected") || undefined
    : undefined;
  const staffKey: StaffKey | undefined = isMyView
    ? { kind: "user", id: user.id }
    : parseStaffKey(selectedStaffParam);

  const setTab = (mode: ScheduleTab) => {
    setSearchParams(
      prev => {
        const next = new URLSearchParams(prev);
        const param = viewParamFor(mode, {
          platform,
          canUseMyView,
          canPickSchedule: permissions.canPickSchedule,
          canUseStudentsTab,
        });
        if (param === null) {
          next.delete("view");
        } else {
          next.set("view", param);
        }
        if (mode !== "staff") next.delete("selected");
        return next;
      },
      { replace: true }
    );
    trackWithActor(AnalyticsEvent.StaffViewToggled, currentRole?.role, {
      view: mode,
    });
  };

  // `param` is staffKeyToParam(member.key): a user id or a name.
  const selectStaff = (param: string | undefined) => {
    setSearchParams(
      prev => {
        const next = new URLSearchParams(prev);
        if (param) next.set("selected", param);
        else next.delete("selected");
        return next;
      },
      { replace: true }
    );
    if (param) {
      trackWithActor(AnalyticsEvent.StaffViewStaffSelected, currentRole?.role);
    }
  };

  return {
    tab,
    tabs: scheduleTabs({ canUseStaffView, canUseMyView, canUseStudentsTab }),
    isStaffTab,
    isMyView,
    isStaffView,
    selectedStaffParam,
    staffKey,
    setTab,
    selectStaff,
  };
}
