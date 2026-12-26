/**
 * Time slots utility
 * Provides functions for managing and categorizing time slots
 */

import type { TimeSlot } from "@/types";
import i18n from "./i18n";

// Time slot categories based on PRD requirements
export const TIME_SLOT_CATEGORIES = {
  MEETINGS: ["מפגש בוקר", "מפגש צהריים"],
  BREAKS: ["ארוחת בוקר", "הפסקה גדולה", "הפסקה קטנה", "ארוחת צהריים"],
  LESSONS: [
    "שיעור ראשון",
    "שיעור שני",
    "שיעור שלישי",
    "שיעור רביעי",
    "שיעור חמישי",
    "שיעור שישי",
  ],
} as const;

export type TimeSlotCategory = keyof typeof TIME_SLOT_CATEGORIES;

/**
 * Get the category of a time slot based on its name
 */
export function getTimeSlotCategory(
  timeSlotName: string
): TimeSlotCategory | null {
  for (const [category, names] of Object.entries(TIME_SLOT_CATEGORIES)) {
    if ((names as readonly string[]).includes(timeSlotName)) {
      return category as TimeSlotCategory;
    }
  }
  return null;
}

/**
 * Check if a time slot is a lesson (can have classes)
 */
export function isLessonTimeSlot(timeSlot: TimeSlot): boolean {
  return (TIME_SLOT_CATEGORIES.LESSONS as readonly string[]).includes(
    timeSlot.name
  );
}

/**
 * Check if a time slot is a break
 */
export function isBreakTimeSlot(timeSlot: TimeSlot): boolean {
  return (TIME_SLOT_CATEGORIES.BREAKS as readonly string[]).includes(
    timeSlot.name
  );
}

/**
 * Check if a time slot is a meeting
 */
export function isMeetingTimeSlot(timeSlot: TimeSlot): boolean {
  return (TIME_SLOT_CATEGORIES.MEETINGS as readonly string[]).includes(
    timeSlot.name
  );
}

/**
 * Check if a time slot is a break or a meeting -- the slots that hold
 * Classes only when staff assign them
 */
export function isNonLessonTimeSlot(timeSlot: TimeSlot): boolean {
  return isBreakTimeSlot(timeSlot) || isMeetingTimeSlot(timeSlot);
}

/**
 * Filter time slots by category
 */
export function filterTimeSlotsByCategory(
  timeSlots: TimeSlot[],
  category: TimeSlotCategory
): TimeSlot[] {
  const categoryNames = TIME_SLOT_CATEGORIES[category];
  return timeSlots.filter(slot =>
    (categoryNames as readonly string[]).includes(slot.name)
  );
}

/**
 * Get lesson time slots only (excludes breaks and meetings)
 */
export function getLessonTimeSlots(timeSlots: TimeSlot[]): TimeSlot[] {
  return filterTimeSlotsByCategory(timeSlots, "LESSONS");
}

/**
 * Get default time slots (based on PRD)
 */
export function getDefaultTimeSlots(): Omit<
  TimeSlot,
  "id" | "createdAt" | "updatedAt"
>[] {
  return [
    { name: "מפגש בוקר", startTime: "08:30", endTime: "09:00" },
    { name: "ארוחת בוקר", startTime: "09:00", endTime: "09:10" },
    { name: "שיעור ראשון", startTime: "09:10", endTime: "09:50" },
    { name: "שיעור שני", startTime: "09:50", endTime: "10:30" },
    { name: "הפסקה גדולה", startTime: "10:30", endTime: "11:00" },
    { name: "שיעור שלישי", startTime: "11:00", endTime: "11:40" },
    { name: "שיעור רביעי", startTime: "11:40", endTime: "12:20" },
    { name: "הפסקה קטנה", startTime: "12:20", endTime: "12:30" },
    { name: "מפגש צהריים", startTime: "12:30", endTime: "12:45" },
    { name: "ארוחת צהריים", startTime: "12:45", endTime: "13:30" },
    { name: "שיעור חמישי", startTime: "13:30", endTime: "14:15" },
    { name: "שיעור שישי", startTime: "14:15", endTime: "15:00" },
  ];
}

/**
 * Validate time slot name against PRD requirements
 */
export function isValidTimeSlotName(name: string): boolean {
  const allNames = Object.values(TIME_SLOT_CATEGORIES).flat() as string[];
  return allNames.includes(name);
}

/**
 * Get time slot display info with styling hints
 */
export function getTimeSlotDisplayInfo(timeSlot: TimeSlot): {
  category: TimeSlotCategory | null;
  isSelectable: boolean;
  cssClass: string;
  description: string;
} {
  const category = getTimeSlotCategory(timeSlot.name);

  switch (category) {
    case "LESSONS":
      return {
        category,
        isSelectable: true,
        cssClass: "lesson-slot",
        description: i18n.t("timeSlots.lessonDescription"),
      };
    case "BREAKS":
      return {
        category,
        isSelectable: false,
        cssClass: "break-slot",
        description: i18n.t("timeSlots.breakDescription"),
      };
    case "MEETINGS":
      return {
        category,
        isSelectable: false,
        cssClass: "meeting-slot",
        description: i18n.t("timeSlots.meetingDescription"),
      };
    default:
      return {
        category: null,
        isSelectable: false,
        cssClass: "unknown-slot",
        description: i18n.t("timeSlots.unknownDescription"),
      };
  }
}

// Left-to-right isolate: the run inside it is laid out left to right whatever
// is around it (a Hebrew day name, a slot name, a left-to-right page).
const LRI = "\u2066";
const PDI = "\u2069";

/**
 * "HH:MM:SS" pair -> "start - end" (HH:MM) as an isolated left-to-right run,
 * so every place that shows a range has the start on the left and the end on
 * the right, the convention in Hebrew. (Unmarked, the order on screen would
 * depend on the text around the range.) One side missing: the other one
 * alone.
 */
export function formatTimeRange(startTime: string, endTime: string): string {
  const formatTime = (time: string): string => {
    if (!time) return "";

    // If time is in HH:MM:SS format, convert to HH:MM
    if (time.includes(":")) {
      const parts = time.split(":");
      return `${parts[0]}:${parts[1]}`;
    }

    return time;
  };

  const formattedStart = formatTime(startTime);
  const formattedEnd = formatTime(endTime);

  // If both times are missing, return empty string
  if (!formattedStart && !formattedEnd) {
    return "";
  }

  // If only one time is missing, return the available one
  if (!formattedStart) return formattedEnd;
  if (!formattedEnd) return formattedStart;

  // Both times available, return range
  return `${LRI}${formattedStart} - ${formattedEnd}${PDI}`;
}
