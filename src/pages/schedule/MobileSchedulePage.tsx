import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { ScheduleCatalogProvider } from "../../contexts/ScheduleCatalogContext";
import MobileStaffSchedulePage from "./MobileStaffSchedulePage";
import { useChildScheduleController } from "./useChildScheduleController";
import { scheduleCapabilities } from "./scheduleCapabilities";
import { MobileScheduleView } from "./MobileScheduleView";
import { SlotPickerDrawer } from "./SlotPickerDrawer";
import { useChildDayView } from "./useChildDayView";

// The mobile page's controls: the draft/committed switch and picking classes
// on a day, for the roles that may (see `scheduleCapabilities`).
const caps = scheduleCapabilities("mobile");

// One school day at a time, for parents and children (incl. staff+parent
// users) in mobile UI Mode: a week strip, then the day's slots as a list.
// Swipe or tap the strip to change day. Tapping a lesson opens the
// class-selection sheet when the viewer can edit the shown schedule (a
// parent or child in the draft view; the committed view is read only).
const MobileScheduleContent: React.FC = () => {
  const { child, view, catalog, selection, overrides, status } =
    useChildScheduleController();

  const [now] = useState(() => new Date());
  const { entriesForDay, onSlotTap, pickerProps } = useChildDayView(
    { catalog, selection, overrides, view },
    caps
  );

  const handleRefresh = () => {
    catalog.reload();
    selection.refetch();
  };

  return (
    <>
      <MobileScheduleView
        caps={caps}
        now={now}
        userChildren={child.list}
        selectedChild={child.selected}
        childrenLoading={child.loading}
        canManageChildren={child.canManage}
        canPickSchedule={child.canPick}
        viewCommitted={view.committed}
        viewStatus={view.status}
        pageLoading={status.pageLoading}
        scheduleGridLoading={status.gridLoading}
        loading={status.loading}
        error={status.error}
        entriesForDay={entriesForDay}
        setViewCommitted={view.setCommitted}
        handleRefresh={handleRefresh}
        handleParentChildAdded={child.add}
        handleParentChildSelect={child.select}
        onSlotTap={onSlotTap}
      />
      <SlotPickerDrawer {...pickerProps} />
    </>
  );
};

// Parents and children (incl. staff+parent users) get the day view; staff,
// admins and moderators get the staff page (students, my schedule, staff).
const MobileSchedulePage: React.FC = () => {
  const { permissions } = useAuth();
  if (!permissions.canPickSchedule) return <MobileStaffSchedulePage />;
  return (
    <ScheduleCatalogProvider>
      <MobileScheduleContent />
    </ScheduleCatalogProvider>
  );
};

export default MobileSchedulePage;
