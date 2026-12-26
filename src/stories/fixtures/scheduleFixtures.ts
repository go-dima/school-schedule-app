import { ScheduleService } from "@/services/scheduleService";
import type { StaffView } from "@/services/staffScheduleService";
import {
  getDefaultTimeSlots,
  isLessonTimeSlot,
  isMeetingTimeSlot,
} from "../../utils/timeSlots";
import { DAYS_OF_WEEK } from "@/types";
import type {
  TimeSlot,
  ClassWithTimeSlot,
  ScheduleOverrideWithTimeSlot,
  ScheduleSelectionWithClass,
} from "@/types";

// Shared mock schedule data for stories (ScheduleTable, PrintableSchedule),
// so both render the exact same week and stay in sync as it evolves.

// Full school day, including meetings and breaks, so the table renders exactly
// as it does in the app (not just the lesson slots).
export const mockTimeSlots: TimeSlot[] = getDefaultTimeSlots().map(
  (slot, index) => ({
    ...slot,
    id: String(index + 1),
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  })
);

const lessonSlots = mockTimeSlots.filter(isLessonTimeSlot);

const subjects = [
  { title: "מתמטיקה", teacher: "מורה ג'ון נאש" },
  { title: "עברית", teacher: "מורה רחל" },
  { title: "אנגלית", teacher: "מורה דוד" },
  { title: "מדעים", teacher: "מורה מיכל" },
  { title: 'תנ"ך', teacher: "מורה יעל" },
  { title: "אומנות", teacher: "מורה נועה" },
];

// One class per lesson slot per day, so every day of the week has a full
// column of classes to select from.
export const mockClasses: ClassWithTimeSlot[] = DAYS_OF_WEEK.flatMap(day =>
  lessonSlots.map((timeSlot, index) => {
    const subject = subjects[index];
    const gradeStart = ((index + day.key) % 6) + 1;
    const grades =
      (index + day.key) % 3 === 0
        ? [gradeStart]
        : [gradeStart, Math.min(gradeStart + 1, 6)];

    return {
      id: `class-${day.key}-${index}`,
      title: subject.title,
      description: `שיעור ${subject.title} - יום ${day.name}`,
      teacher: subject.teacher,
      slots: [{ dayOfWeek: day.key, timeSlotId: timeSlot.id, timeSlot }],
      grades,
      isMandatory: index === 0,
      isDouble: false,
      groupNumber: null,
      trackNumber: null,
      room: `כיתה ${100 + day.key * 10 + index}`,
      scope: "test" as const,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    };
  })
);

// A handful of slots with several competing classes to choose from, so the
// "multiple classes" cell state shows up throughout the week (not just once).
// Skips day/slot pairs used elsewhere below (the empty slot, the double
// lesson, and each day's pre-selected slot at index 1).
const extraOptions: {
  dayKey: number;
  slotIndex: number;
  title: string;
  teacher: string;
  grades: number[];
  room: string;
}[] = [
  {
    dayKey: 1,
    slotIndex: 2,
    title: "חינוך גופני",
    teacher: "מורה אבי",
    grades: [2, 3],
    room: "אולם ספורט",
  },
  {
    dayKey: 4,
    slotIndex: 4,
    title: "מחשבים",
    teacher: "מורה תום",
    grades: [5, 6],
    room: "כיתת מחשבים",
  },
  {
    dayKey: 4,
    slotIndex: 4,
    title: "מוזיקה",
    teacher: "מורה שירה",
    grades: [1],
    room: "חדר מוזיקה",
  },
  {
    dayKey: 0,
    slotIndex: 3,
    title: "מחול",
    teacher: "מורה דנה",
    grades: [1, 2],
    room: "אולם מחול",
  },
  {
    dayKey: 3,
    slotIndex: 0,
    title: "רובוטיקה",
    teacher: "מורה גיל",
    grades: [4, 5],
    room: "מעבדת רובוטיקה",
  },
  {
    dayKey: 0,
    slotIndex: 5,
    title: "שחמט",
    teacher: "מורה עידו",
    grades: [3],
    room: "חדר העשרה",
  },
  {
    dayKey: 0,
    slotIndex: 5,
    title: "דרמה",
    teacher: "מורה טל",
    grades: [4],
    room: "חדר דרמה",
  },
];

mockClasses.push(
  ...extraOptions.map((option, index) => {
    const timeSlot = lessonSlots[option.slotIndex];
    return {
      id: `class-${option.dayKey}-${option.slotIndex}-extra-${index}`,
      title: option.title,
      description: `שיעור ${option.title}`,
      teacher: option.teacher,
      slots: [{ dayOfWeek: option.dayKey, timeSlotId: timeSlot.id, timeSlot }],
      grades: option.grades,
      isMandatory: false,
      isDouble: false,
      groupNumber: null,
      trackNumber: null,
      room: option.room,
      scope: "test" as const,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    };
  })
);

// Leave Wednesday's last lesson with no classes at all, so the empty-slot
// state shows up too.
mockClasses.splice(
  mockClasses.findIndex(cls => cls.id === "class-3-5"),
  1
);

// Turn Tuesday's last two lesson slots into a double lesson.
export const doubleDayKey = 2;
const [doubleFirstSlot, doubleSecondSlot] = lessonSlots.slice(-2);
const doubleClassIndex = mockClasses.findIndex(
  cls =>
    cls.id === `class-${doubleDayKey}-${lessonSlots.indexOf(doubleFirstSlot)}`
);
mockClasses.splice(doubleClassIndex, 1);
mockClasses.splice(
  mockClasses.findIndex(
    cls =>
      cls.id ===
      `class-${doubleDayKey}-${lessonSlots.indexOf(doubleSecondSlot)}`
  ),
  1,
  {
    id: `class-${doubleDayKey}-double`,
    title: "אומנות - שיעור כפול",
    description: "שיעור אומנות כפול - יום שלישי",
    teacher: "מורה נועה",
    slots: [
      {
        dayOfWeek: doubleDayKey,
        timeSlotId: doubleFirstSlot.id,
        timeSlot: doubleFirstSlot,
      },
      {
        dayOfWeek: doubleDayKey,
        timeSlotId: doubleSecondSlot.id,
        timeSlot: doubleSecondSlot,
      },
    ],
    grades: [4, 5],
    isMandatory: true,
    isDouble: true,
    groupNumber: null,
    trackNumber: null,
    room: "חדר אומנות",
    scope: "test",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  }
);

// Build the weekly schedule properly to handle double lessons
export const mockWeeklySchedule =
  ScheduleService.buildWeeklySchedule(mockClasses);

// One selected class per day (skipping the "multiple classes" cell and the
// double lesson pair), so selection is partial and spread across every day.
export const selectedClassIds = DAYS_OF_WEEK.filter(
  day => day.key !== doubleDayKey
).map(day => `class-${day.key}-1`);
selectedClassIds.push(`class-${doubleDayKey}-double`);

// Builds the ScheduleSelectionWithClass[] the ScheduleTable needs (via
// `userSelections`) to detect time conflicts, from a list of selected class ids.
export const buildUserSelections = (
  classIds: string[]
): ScheduleSelectionWithClass[] =>
  classIds
    .map(classId => mockClasses.find(cls => cls.id === classId))
    .filter((cls): cls is ClassWithTimeSlot => Boolean(cls))
    .map(cls => ({
      id: `selection-${cls.id}`,
      userId: "user-1",
      classId: cls.id,
      status: "committed" as const,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
      class: cls,
    }));

export const mockUserSelections = buildUserSelections(selectedClassIds);

// Two of Thursday's "multiple classes" options ("מחשבים" and "מוזיקה") share
// the same day/time slot. Selecting both at once (which the drawer normally
// prevents, but can happen e.g. via a conflicting track pick) demonstrates
// the conflict border on the schedule cell.
export const conflictingClassIds = [
  ...selectedClassIds,
  "class-4-4-extra-1",
  "class-4-4-extra-2",
];
export const conflictingUserSelections =
  buildUserSelections(conflictingClassIds);

// Staff-authored one-off lessons for the StaffOverrides story: one dropped
// onto an ordinary lesson slot (coexisting with the day's other, unselected
// options) and one onto a fixed slot (a break), which never opens the normal
// selection drawer and so relies entirely on the hover footer button.
const overrideLessonSlot = lessonSlots[0];
const overrideBreakSlot = mockTimeSlots.find(
  slot => !isLessonTimeSlot(slot)
) as TimeSlot;

// A double-lesson (mandatory) class already occupies its first slot -- this
// override lands on the exact same day/slot to demonstrate that an override
// replaces a mandatory/selected catalog class in the grid entirely, rather
// than stacking alongside it.
const mandatoryDoubleClass = mockClasses.find(
  cls => cls.id === `class-${doubleDayKey}-double`
)!;
const mandatorySlot = mandatoryDoubleClass.slots[0].timeSlot;

export const mockOverrides: ScheduleOverrideWithTimeSlot[] = [
  {
    id: "override-lesson",
    childId: "child-1",
    title: "חונכות אישית",
    teacher: "מורה טל",
    room: "חדר 7",
    dayOfWeek: 1,
    timeSlotId: overrideLessonSlot.id,
    scope: "test",
    createdBy: "staff-1",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    timeSlot: overrideLessonSlot,
  },
  {
    id: "override-break",
    childId: "child-1",
    title: "שיחה אישית",
    teacher: "יועצת בית הספר",
    room: "חדר יעוץ",
    dayOfWeek: 0,
    timeSlotId: overrideBreakSlot.id,
    scope: "test",
    createdBy: "staff-1",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    timeSlot: overrideBreakSlot,
  },
  {
    id: "override-over-mandatory",
    childId: "child-1",
    title: "ציור",
    teacher: "אין",
    room: "",
    dayOfWeek: doubleDayKey,
    timeSlotId: mandatorySlot.id,
    scope: "test",
    createdBy: "staff-1",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    timeSlot: mandatorySlot,
  },
];

// A Class on a meeting slot (מפגש בוקר), selected for the child on Sunday
// only: that cell shows the class instead of the label and the row grows to
// fit it, while the other days keep the label.
const morningMeeting = mockTimeSlots.find(isMeetingTimeSlot)!;
export const morningMeetingClass: ClassWithTimeSlot = {
  ...mockClasses[0],
  id: "morning-meeting-group",
  title: "מפגש בוקר – קבוצת נועה",
  teacher: "מורה נועה",
  grades: [1, 2, 3, 4, 5, 6],
  isDouble: false,
  slots: [
    { dayOfWeek: 0, timeSlotId: morningMeeting.id, timeSlot: morningMeeting },
  ],
};
export const withMorningMeeting = [...mockClasses, morningMeetingClass];
export const withMorningMeetingWeeklySchedule =
  ScheduleService.buildWeeklySchedule(withMorningMeeting);
export const morningMeetingSelected = [
  ...selectedClassIds,
  morningMeetingClass.id,
];

// A staff member's week for the StaffWeek story: every lesson is shown as a
// selected card (as Staff View renders it), so most rows hold full cards.
// It adds the dense cells a staff week has: a second lesson in the double
// lesson's continuation slot (a continuation card plus a lesson card in one
// cell) and Thursday's two lessons in one slot. Sunday's last slot is left
// unselected, so it shows the "N lessons, click to select" card.
const staffExtraClass: ClassWithTimeSlot = {
  ...mockClasses[0],
  id: `class-${doubleDayKey}-staff-extra`,
  title: "תיאטרון",
  description: "שיעור תיאטרון",
  teacher: "מורה לילך",
  grades: [5, 6],
  isMandatory: false,
  isDouble: false,
  room: "חדר דרמה",
  slots: [
    {
      dayOfWeek: doubleDayKey,
      timeSlotId: doubleSecondSlot.id,
      timeSlot: doubleSecondSlot,
    },
  ],
};
export const staffWeekClasses = [...mockClasses, staffExtraClass];
export const staffWeekWeeklySchedule =
  ScheduleService.buildWeeklySchedule(staffWeekClasses);
const sundayLastSlot = lessonSlots[lessonSlots.length - 1];
export const staffWeekSelectedIds = staffWeekClasses
  .filter(
    cls =>
      !cls.slots.some(
        s => s.dayOfWeek === 0 && s.timeSlotId === sundayLastSlot.id
      )
  )
  .map(cls => cls.id);
export const staffWeekUserSelections = staffWeekClasses
  .filter(cls => staffWeekSelectedIds.includes(cls.id))
  .map(cls => ({
    id: `selection-${cls.id}`,
    userId: "user-1",
    classId: cls.id,
    status: "committed" as const,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    class: cls,
  }));

// One staff member's week as Staff View feeds it (`StaffView`): their own
// lessons, one per slot (the first class offered there), plus the extra
// lesson in Tuesday's double-lesson slot, which clashes. Every lesson is
// picked, so no cell is "unselected".
const staffMemberClasses = (() => {
  const seen = new Set<string>();
  const own = mockClasses.filter(cls => {
    const keys = cls.slots.map(s => `${s.dayOfWeek}-${s.timeSlotId}`);
    if (keys.some(k => seen.has(k))) return false;
    keys.forEach(k => seen.add(k));
    return true;
  });
  return [...own, staffExtraClass];
})();
export const staffWeekView: StaffView = {
  classes: staffMemberClasses,
  weeklySchedule: ScheduleService.buildWeeklySchedule(staffMemberClasses),
  selectedClasses: staffMemberClasses.map(cls => cls.id),
  userSelections: staffMemberClasses.map(cls => ({
    id: `selection-${cls.id}`,
    userId: "user-1",
    classId: cls.id,
    status: "committed" as const,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    class: cls,
  })),
  extraEnrollmentCounts: new Map(),
};
