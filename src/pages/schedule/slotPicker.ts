import { ScheduleService } from "@/services/scheduleService";
import type { ClassWithTimeSlot, ScheduleSelectionWithClass } from "@/types";

/**
 * The classes of one slot that clash with a lesson in ANOTHER slot, for the
 * mobile sheet, where a tap replaces the slot's choice.
 * `ScheduleService.getDrawerConflicts` returns nothing once the slot has a
 * selection (the desktop drawer makes the user unselect first), so a
 * replacement that clashes elsewhere would be offered. Asking it with no
 * selection finds those clashes; the slot's own selected classes are then
 * taken out, so a saved double lesson that overlaps another slot can still be
 * unmarked.
 */
export function replaceableConflicts(
  classes: ClassWithTimeSlot[],
  userSelections: ScheduleSelectionWithClass[],
  selectedClassIds: string[],
  day: number,
  timeSlotId: string
): ClassWithTimeSlot[] {
  return ScheduleService.getDrawerConflicts(
    classes,
    userSelections,
    [],
    day,
    timeSlotId
  ).filter(cls => !selectedClassIds.includes(cls.id));
}
