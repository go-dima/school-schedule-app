import { useCallback, useState } from "react";
import type { ChildScheduleController } from "./useChildScheduleController";
import { buildDayAgenda } from "./dayAgenda";
import type { ScheduleCapabilities } from "./scheduleCapabilities";
import type { PickedSlot, SlotPickerDrawerProps } from "./SlotPickerDrawer";

// The slice of the controller the day view reads: the child's catalog,
// picks, overrides and grade. A slice, so tests and stories need not build
// the whole controller.
export interface ChildDayViewSource {
  catalog: Pick<ChildScheduleController["catalog"], "timeSlots" | "weekly">;
  selection: Pick<
    ChildScheduleController["selection"],
    | "ids"
    | "schedule"
    | "draftIds"
    | "lockedIds"
    | "canSelect"
    | "select"
    | "unselect"
  > & { trackChild?: { groupNumber?: number | null } | null };
  overrides: Pick<ChildScheduleController["overrides"], "list">;
  view: Pick<ChildScheduleController["view"], "grade">;
}

// A child's day list and its class-selection sheet, wired: the agenda for a
// day, the tap handler that opens the sheet (only when `caps.canPickClasses`
// is on and the viewer can edit the shown schedule: a parent in the draft
// view, or staff on a picked student), and the sheet's props. Shared by the
// parents' mobile page and the staff students tab.
export function useChildDayView(
  { catalog, selection, overrides, view }: ChildDayViewSource,
  caps: Pick<ScheduleCapabilities, "canPickClasses">
) {
  // The tapped slot stays set while the sheet closes, so it can animate out.
  const [pickedSlot, setPickedSlot] = useState<PickedSlot | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const entriesForDay = useCallback(
    (day: number) =>
      buildDayAgenda({
        day,
        timeSlots: catalog.timeSlots,
        weeklySchedule: catalog.weekly,
        selectedClassIds: selection.ids,
        userSelections: selection.schedule,
        overrides: overrides.list,
        userGrade: view.grade,
        childGroupNumber: selection.trackChild?.groupNumber,
      }),
    [
      catalog.timeSlots,
      catalog.weekly,
      selection.ids,
      selection.schedule,
      overrides.list,
      view.grade,
      selection.trackChild?.groupNumber,
    ]
  );

  const onSlotTap =
    caps.canPickClasses && selection.canSelect
      ? (day: number, timeSlot: PickedSlot["timeSlot"]) => {
          setPickedSlot({ day, timeSlot });
          setPickerOpen(true);
        }
      : undefined;

  const pickerProps: SlotPickerDrawerProps = {
    slot: pickedSlot,
    open: pickerOpen,
    onClose: () => setPickerOpen(false),
    weeklySchedule: catalog.weekly,
    timeSlots: catalog.timeSlots,
    userGrade: view.grade,
    childGroupNumber: selection.trackChild?.groupNumber,
    selectedClassIds: selection.ids,
    userSelections: selection.schedule,
    lockedClassIds: [...selection.lockedIds],
    draftPickedClassIds: [...selection.draftIds],
    onSelect: selection.select,
    onUnselect: selection.unselect,
  };

  return { entriesForDay, onSlotTap, pickerProps };
}
