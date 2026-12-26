import React from "react";
import { useTranslation } from "react-i18next";
import {
  ActionBar,
  AppAlert,
  FilterField,
  FiltersBar,
  PageLoading,
} from "@/primitives";
import { StaffPicker } from "@/elements/StaffPicker";
import { StudentSearchSelector } from "../../components/StudentSearchSelector";
import type { Child, StaffMember, TimeSlot } from "@/types";
import type { AgendaEntry } from "./dayAgenda";
import { ScheduleDayView } from "./ScheduleDayView";
import { ScheduleViewTabs } from "./ScheduleViewTabs";
import type { ScheduleTab } from "./scheduleView";
import "./MobileSchedulePage.css";

export interface MobileStaffScheduleViewProps {
  /** The current time; a prop so stories and tests can pin the week. */
  now: Date;
  /** The tabs on offer (`scheduleTabs`); the bar hides with fewer than two. */
  tabs: ScheduleTab[];
  tab: ScheduleTab;
  onTabChange: (tab: ScheduleTab) => void;
  pageLoading: boolean;
  /** The shown tab's week is loading: the rows' spinner. */
  gridLoading: boolean;
  /** A load or refresh is in flight: the refresh button spins, pickers wait. */
  loading: boolean;
  onRefresh: () => void;
  error: string | null | undefined;
  /** The shown tab's week, one day at a time. */
  entriesForDay: (day: number) => AgendaEntry[];
  /** Makes the students tab's rows tappable (the class-selection sheet). The
   * staff and my-schedule weeks are never tappable. */
  onSlotTap?: (day: number, timeSlot: TimeSlot) => void;
  students: {
    list: Child[];
    selectedId: string | null | undefined;
    loading: boolean;
    onSelect: (childId: string | undefined) => void;
    onAdd: (child: Child) => void;
    /** Grade prefilled in the "add student" form. */
    defaultGrade?: number;
    /** The viewer has no save target (admin or moderator without the staff
     * role): no picks load, so each lesson row shows the classes on offer,
     * not the student's schedule. A notice says so. */
    offerOnly?: boolean;
  };
  staff: {
    members: StaffMember[];
    loading: boolean;
    /** staffKeyToParam(member.key): a user id or a name. */
    selected: string | undefined;
    onSelect: (param: string | undefined) => void;
  };
}

// The mobile Schedule page for staff and admins, from plain props so
// Storybook can render it without the app's contexts: view tabs (students,
// my schedule, staff), a picker for the students and staff tabs, and the
// chosen week as the day list. MobileStaffSchedulePage feeds it.
export const MobileStaffScheduleView: React.FC<
  MobileStaffScheduleViewProps
> = ({
  now,
  tabs,
  tab,
  onTabChange,
  pageLoading,
  gridLoading,
  loading,
  onRefresh,
  error,
  entriesForDay,
  onSlotTap,
  students,
  staff,
}) => {
  const { t } = useTranslation();

  if (pageLoading) {
    return <PageLoading label={t("schedule.page.loading")} />;
  }

  const showsStudents = tab === "student";
  const showsStaff = tab === "staff";
  // My Schedule needs no pick; the other tabs wait for one.
  const hasWeek = showsStudents
    ? !!students.selectedId
    : showsStaff
      ? !!staff.selected
      : true;

  return (
    <div className="mobile-schedule">
      {tabs.length > 1 && (
        <ScheduleViewTabs
          tabs={tabs}
          tab={tab}
          onChange={onTabChange}
          extra={
            <ActionBar
              actions={{
                refresh: {
                  iconOnly: true,
                  onClick: onRefresh,
                  loading,
                  disabled: loading,
                },
              }}
            />
          }
        />
      )}

      {(showsStudents || showsStaff) && (
        <FiltersBar variant="flat" sheetOnMobile={false} disabled={loading}>
          {showsStudents && (
            <FilterField label={t("schedule.page.labels.selectChildForStaff")}>
              <StudentSearchSelector
                children={students.list}
                selectedChildId={students.selectedId || null}
                onChildSelect={students.onSelect}
                onChildAdded={students.onAdd}
                placeholder={t(
                  "schedule.page.placeholders.selectChildForStaff"
                )}
                disabled={loading || students.loading}
                defaultGrade={students.defaultGrade}
                mode="pick"
              />
            </FilterField>
          )}
          {showsStaff && (
            <FilterField label={t("schedule.page.labels.selectStaff")}>
              <StaffPicker
                members={staff.members}
                loading={staff.loading}
                value={staff.selected}
                onChange={staff.onSelect}
                disabled={loading}
                placeholder={t("schedule.page.placeholders.selectStaff")}
              />
            </FilterField>
          )}
        </FiltersBar>
      )}

      {showsStudents && !students.selectedId && (
        <AppAlert
          type="warning"
          showIcon
          message={t("schedule.page.alerts.noChildSelected.title")}
          description={t("schedule.page.alerts.noChildSelected.description")}
        />
      )}
      {showsStudents && students.selectedId && students.offerOnly && (
        <AppAlert
          type="info"
          showIcon
          message={t("schedule.page.alerts.classesOnOffer")}
        />
      )}
      {showsStaff && !staff.selected && (
        <AppAlert
          type="info"
          showIcon
          message={t("schedule.page.alerts.noStaffSelected.title")}
          description={t("schedule.page.alerts.noStaffSelected.description")}
        />
      )}
      {error && (
        <AppAlert
          type="error"
          showIcon
          closable
          message={t("schedule.page.error.loadData")}
          description={error}
        />
      )}

      {hasWeek && (
        <ScheduleDayView
          now={now}
          entriesForDay={entriesForDay}
          loading={gridLoading}
          onSlotTap={showsStudents ? onSlotTap : undefined}
        />
      )}
    </div>
  );
};
