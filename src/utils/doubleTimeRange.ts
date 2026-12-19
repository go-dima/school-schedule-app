import { ScheduleService } from "../services/scheduleService";
import { formatTimeRange } from "./timeSlots";
import type { TimeSlot, ClassWithTimeSlot } from "../types";

// Helper function to get combined time range for double lessons
export const getDoubleTimeRange = (
  cls: ClassWithTimeSlot,
  allTimeSlots: TimeSlot[]
): string => {
  const primaryTimeSlot = ScheduleService.getPrimarySlot(cls).timeSlot;

  if (!cls.isDouble)
    return formatTimeRange(primaryTimeSlot.startTime, primaryTimeSlot.endTime);

  // Find the next consecutive time slot
  const nextTimeSlot = ScheduleService.getNextConsecutiveTimeSlot(
    primaryTimeSlot,
    allTimeSlots
  );
  if (nextTimeSlot) {
    return formatTimeRange(primaryTimeSlot.startTime, nextTimeSlot.endTime);
  }

  // Fallback to original time if next slot not found
  return formatTimeRange(primaryTimeSlot.startTime, primaryTimeSlot.endTime);
};
