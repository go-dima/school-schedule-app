import { ScheduleService } from "@/services/scheduleService";
import type { StaffView } from "@/services/staffScheduleService";
import { isLessonTimeSlot } from "../../utils/timeSlots";
import type {
  ClassWithTimeSlot,
  ScheduleOverrideWithTimeSlot,
  ScheduleSelectionWithClass,
  TimeSlot,
  WeeklySchedule,
} from "@/types";
import { classMatchesGrade } from "@/utils/grades";

/** What one time slot of the mobile day view shows. */
export type AgendaEntry =
  | {
      kind: "overrides";
      timeSlot: TimeSlot;
      overrides: ScheduleOverrideWithTimeSlot[];
    }
  | {
      kind: "selected";
      timeSlot: TimeSlot;
      classes: ClassWithTimeSlot[];
      /** Ids of classes shown as a Double Lesson's second slot. */
      continuationIds: string[];
      hasConflict: boolean;
    }
  | { kind: "nonLesson"; timeSlot: TimeSlot }
  | { kind: "unselected"; timeSlot: TimeSlot; optionCount: number }
  | { kind: "empty"; timeSlot: TimeSlot };

export interface DayAgendaInput {
  day: number;
  timeSlots: TimeSlot[];
  weeklySchedule: WeeklySchedule;
  selectedClassIds: string[];
  userSelections: ScheduleSelectionWithClass[];
  overrides: ScheduleOverrideWithTimeSlot[];
  userGrade?: number;
  childGroupNumber?: number | null;
}

/**
 * The classes on offer in one day and time slot for a student: filtered by
 * grade and by the child's group (a class already selected always stays, as
 * on the desktop grid). The day list and the class-selection sheet both read
 * a cell through this.
 */
export function classesInCell(input: {
  day: number;
  timeSlotId: string;
  weeklySchedule: WeeklySchedule;
  selectedClassIds: string[];
  userGrade?: number;
  childGroupNumber?: number | null;
}): ClassWithTimeSlot[] {
  const {
    day,
    timeSlotId,
    weeklySchedule,
    selectedClassIds,
    userGrade,
    childGroupNumber,
  } = input;
  return (weeklySchedule[day]?.[timeSlotId] || [])
    .filter(cls => !userGrade || classMatchesGrade(cls, userGrade))
    .filter(
      cls =>
        childGroupNumber === undefined ||
        selectedClassIds.includes(cls.id) ||
        cls.groupNumber === null ||
        cls.groupNumber === childGroupNumber
    );
}

/**
 * One day of the schedule as a list, one entry per time slot in start-time
 * order. Mirrors ScheduleTable's cell rules for a single day column, so the
 * mobile day view and the desktop grid show the same thing: an override
 * replaces the slot; a selected class (incl. a Double Lesson's second slot)
 * shows as a card; a break/meeting with no selected class shows its label;
 * otherwise the number of classes on offer, or nothing.
 */
export function buildDayAgenda(input: DayAgendaInput): AgendaEntry[] {
  const {
    day,
    timeSlots,
    weeklySchedule,
    selectedClassIds,
    userSelections,
    overrides,
    userGrade,
    childGroupNumber,
  } = input;
  const isSelected = (cls: ClassWithTimeSlot) =>
    selectedClassIds.includes(cls.id);

  // Same de-duplication and order as ScheduleTable's rows.
  const seen = new Set<string>();
  const slots = timeSlots
    .filter(slot => {
      const key = `${slot.startTime}-${slot.endTime}-${slot.name}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return slots.map((timeSlot): AgendaEntry => {
    const cellOverrides = ScheduleService.getOverridesForCell(
      overrides,
      day,
      timeSlot.id
    );
    if (cellOverrides.length > 0) {
      return { kind: "overrides", timeSlot, overrides: cellOverrides };
    }

    const inCell = classesInCell({
      day,
      timeSlotId: timeSlot.id,
      weeklySchedule,
      selectedClassIds,
      userGrade,
      childGroupNumber,
    });

    const continuationIds = inCell
      .filter(
        cls =>
          isSelected(cls) &&
          ScheduleService.isDoubleLessonSecondSlot(
            cls,
            day,
            timeSlot.id,
            timeSlots
          )
      )
      .map(cls => cls.id);
    const selected = inCell.filter(isSelected);

    if (selected.length > 0) {
      return {
        kind: "selected",
        timeSlot,
        classes: selected,
        continuationIds,
        hasConflict: selected.some(cls =>
          ScheduleService.hasConflictInSlot(
            userSelections,
            cls,
            day,
            timeSlot.id
          )
        ),
      };
    }

    if (!isLessonTimeSlot(timeSlot)) return { kind: "nonLesson", timeSlot };

    return inCell.length > 0
      ? { kind: "unselected", timeSlot, optionCount: inCell.length }
      : { kind: "empty", timeSlot };
  });
}

/**
 * One day of one staff member's week: `buildDayAgenda` over the Staff View
 * feed, where every lesson counts as picked (so a row is a lesson card, a
 * break label or a gap, never "N classes on offer") and two lessons in one
 * slot flag a conflict. No overrides, grade or group: the feed already holds
 * the member's own lessons.
 */
export function buildStaffDayAgenda(
  day: number,
  timeSlots: TimeSlot[],
  staffView: StaffView
): AgendaEntry[] {
  return buildDayAgenda({
    day,
    timeSlots,
    weeklySchedule: staffView.weeklySchedule,
    selectedClassIds: staffView.selectedClasses,
    userSelections: staffView.userSelections,
    overrides: [],
  });
}
