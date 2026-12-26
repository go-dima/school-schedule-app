import React from "react";
import ClassSelectionDrawer from "../../components/ClassSelectionDrawer";
import type {
  ScheduleSelectionWithClass,
  TimeSlot,
  WeeklySchedule,
} from "@/types";
import { classesInCell } from "./dayAgenda";
import { replaceableConflicts } from "./slotPicker";

export interface PickedSlot {
  day: number;
  timeSlot: TimeSlot;
}

export interface SlotPickerDrawerProps {
  /** The slot the day list's tap chose; nothing renders until there is one. */
  slot: PickedSlot | null;
  open: boolean;
  onClose: () => void;
  weeklySchedule: WeeklySchedule;
  timeSlots: TimeSlot[];
  userGrade?: number;
  childGroupNumber?: number | null;
  selectedClassIds: string[];
  userSelections: ScheduleSelectionWithClass[];
  lockedClassIds: string[];
  draftPickedClassIds: string[];
  onSelect: (classId: string) => Promise<boolean>;
  onUnselect: (classId: string) => Promise<boolean>;
}

// Wiring only: the classes and clashes of the tapped slot, handed to the
// class-selection drawer (a bottom sheet in mobile mode, where a tap marks
// and Confirm saves). No overrides and no create-class here: staff tools are
// not part of the mobile day view.
export const SlotPickerDrawer: React.FC<SlotPickerDrawerProps> = ({
  slot,
  open,
  onClose,
  weeklySchedule,
  timeSlots,
  userGrade,
  childGroupNumber,
  selectedClassIds,
  userSelections,
  lockedClassIds,
  draftPickedClassIds,
  onSelect,
  onUnselect,
}) => {
  if (!slot) return null;
  const classes = classesInCell({
    day: slot.day,
    timeSlotId: slot.timeSlot.id,
    weeklySchedule,
    selectedClassIds,
    userGrade,
    childGroupNumber,
  });
  return (
    <ClassSelectionDrawer
      open={open}
      onClose={onClose}
      timeSlot={slot.timeSlot}
      dayOfWeek={slot.day}
      timeSlots={timeSlots}
      classes={classes}
      selectedClasses={selectedClassIds}
      draftPickedClassIds={draftPickedClassIds}
      lockedClassIds={lockedClassIds}
      conflictingClasses={replaceableConflicts(
        classes,
        userSelections,
        selectedClassIds,
        slot.day,
        slot.timeSlot.id
      )}
      onClassSelect={onSelect}
      onClassUnselect={onUnselect}
      canSelectClasses
    />
  );
};
