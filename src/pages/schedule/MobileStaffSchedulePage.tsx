import React, { useState } from "react";
import { ScheduleCatalogProvider } from "../../contexts/ScheduleCatalogContext";
import { useStaffSchedule } from "../../hooks/useStaffSchedule";
import { buildStaffDayAgenda } from "./dayAgenda";
import { MobileStaffScheduleView } from "./MobileStaffScheduleView";
import { scheduleCapabilities } from "./scheduleCapabilities";
import { SlotPickerDrawer } from "./SlotPickerDrawer";
import { useChildDayView } from "./useChildDayView";
import { useChildScheduleController } from "./useChildScheduleController";
import { useScheduleViewTab } from "./useScheduleViewTab";

// The mobile page's controls: tapping a lesson on the students tab opens the
// class-selection sheet (staff only; see `useChildDayView`).
const caps = scheduleCapabilities("mobile");

// One school day at a time for staff and admins in mobile UI Mode: the
// students, my schedule and staff tabs over the day view. The students tab
// is a child's schedule (the one a tap may edit, behind `caps.canPickClasses`
// and the viewer's rights, as for parents); my schedule and staff are one
// staff member's plain week. `MobileSchedulePage` sends staff, admins and
// moderators here.
const MobileStaffScheduleContent: React.FC = () => {
  const { staffStudent, view, catalog, selection, overrides, status } =
    useChildScheduleController();
  const {
    tab,
    tabs,
    isStaffTab,
    isStaffView,
    selectedStaffParam,
    staffKey,
    setTab,
    selectStaff,
  } = useScheduleViewTab({ platform: "mobile" });
  const {
    staff: staffMembers,
    staffLoading: staffMembersLoading,
    view: staffView,
    loading: staffViewLoading,
    error: staffViewError,
    refetch: refetchStaffView,
  } = useStaffSchedule(isStaffView, staffKey, { loadStaffList: isStaffTab });
  const childDay = useChildDayView(
    { catalog, selection, overrides, view },
    caps
  );

  const [now] = useState(() => new Date());

  const handleRefresh = () => {
    catalog.reload();
    if (isStaffView) {
      refetchStaffView();
    } else {
      selection.refetch();
    }
  };

  return (
    <>
      <MobileStaffScheduleView
        now={now}
        tabs={tabs}
        tab={tab}
        onTabChange={setTab}
        pageLoading={status.pageLoading}
        gridLoading={isStaffView ? staffViewLoading : status.gridLoading}
        loading={isStaffView ? staffViewLoading : status.loading}
        onRefresh={handleRefresh}
        error={
          isStaffView ? status.catalogError || staffViewError : status.error
        }
        entriesForDay={
          isStaffView
            ? day => buildStaffDayAgenda(day, catalog.timeSlots, staffView)
            : childDay.entriesForDay
        }
        onSlotTap={childDay.onSlotTap}
        students={{
          list: staffStudent.list,
          selectedId: staffStudent.selected?.id,
          loading: staffStudent.loading,
          onSelect: staffStudent.select,
          onAdd: staffStudent.add,
          defaultGrade: view.grade,
          offerOnly: !staffStudent.active,
        }}
        staff={{
          members: staffMembers,
          loading: staffMembersLoading,
          selected: selectedStaffParam,
          onSelect: selectStaff,
        }}
      />
      <SlotPickerDrawer {...childDay.pickerProps} />
    </>
  );
};

const MobileStaffSchedulePage: React.FC = () => (
  <ScheduleCatalogProvider>
    <MobileStaffScheduleContent />
  </ScheduleCatalogProvider>
);

export default MobileStaffSchedulePage;
