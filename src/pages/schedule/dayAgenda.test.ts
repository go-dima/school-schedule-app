import { describe, expect, it } from "vitest";
import {
  buildDayAgenda,
  buildStaffDayAgenda,
  classesInCell,
  type AgendaEntry,
} from "./dayAgenda";
import {
  EMPTY_STAFF_VIEW,
  type StaffView,
} from "@/services/staffScheduleService";
import { isLessonTimeSlot } from "../../utils/timeSlots";
import {
  conflictingClassIds,
  conflictingUserSelections,
  doubleDayKey,
  mockOverrides,
  mockTimeSlots,
  mockUserSelections,
  mockWeeklySchedule,
  morningMeetingClass,
  morningMeetingSelected,
  selectedClassIds,
  staffWeekView,
  withMorningMeetingWeeklySchedule,
} from "../../stories/fixtures/scheduleFixtures";

const lessonSlots = mockTimeSlots.filter(isLessonTimeSlot);

const agenda = (
  day: number,
  overrides: Partial<Parameters<typeof buildDayAgenda>[0]> = {}
) =>
  buildDayAgenda({
    day,
    timeSlots: mockTimeSlots,
    weeklySchedule: mockWeeklySchedule,
    selectedClassIds,
    userSelections: mockUserSelections,
    overrides: [],
    ...overrides,
  });

const entryFor = (entries: AgendaEntry[], timeSlotId: string) =>
  entries.find(e => e.timeSlot.id === timeSlotId)!;

describe("buildDayAgenda", () => {
  it("has one entry per time slot, in start-time order", () => {
    const entries = agenda(0);
    expect(entries).toHaveLength(mockTimeSlots.length);
    const starts = entries.map(e => e.timeSlot.startTime);
    expect(starts).toEqual([...starts].sort());
  });

  it("shows the selected class of a lesson slot", () => {
    // class-0-1: Sunday, second lesson slot.
    const entry = entryFor(agenda(0), lessonSlots[1].id);
    expect(entry.kind).toBe("selected");
    if (entry.kind !== "selected") return;
    expect(entry.classes.map(c => c.id)).toEqual(["class-0-1"]);
    expect(entry.hasConflict).toBe(false);
  });

  it("counts the options of a lesson slot with no selection", () => {
    const entry = entryFor(agenda(0), lessonSlots[0].id);
    expect(entry).toMatchObject({ kind: "unselected", optionCount: 1 });
  });

  it("marks an empty lesson slot", () => {
    // Wednesday's last lesson slot has no classes in the fixtures.
    const entry = entryFor(agenda(3), lessonSlots[5].id);
    expect(entry.kind).toBe("empty");
  });

  it("shows a break or meeting label when nothing is selected there", () => {
    const nonLesson = mockTimeSlots.find(s => !isLessonTimeSlot(s))!;
    expect(entryFor(agenda(0), nonLesson.id).kind).toBe("nonLesson");
  });

  it("shows a class selected on a meeting slot instead of the label", () => {
    const meetingSlotId = morningMeetingClass.slots[0].timeSlotId;
    const entry = entryFor(
      agenda(0, {
        weeklySchedule: withMorningMeetingWeeklySchedule,
        selectedClassIds: morningMeetingSelected,
      }),
      meetingSlotId
    );
    expect(entry).toMatchObject({ kind: "selected" });
  });

  it("shows both slots of a selected Double Lesson, the second as a continuation", () => {
    const [first, second] = lessonSlots.slice(-2);
    const entries = agenda(doubleDayKey);
    const a = entryFor(entries, first.id);
    const b = entryFor(entries, second.id);
    expect(a).toMatchObject({ kind: "selected", continuationIds: [] });
    expect(b).toMatchObject({
      kind: "selected",
      continuationIds: [`class-${doubleDayKey}-double`],
    });
  });

  it("lets an override replace the slot", () => {
    const override = mockOverrides.find(
      o => o.id === "override-over-mandatory"
    )!;
    const entry = entryFor(
      agenda(doubleDayKey, { overrides: mockOverrides }),
      override.timeSlotId
    );
    expect(entry).toMatchObject({ kind: "overrides" });
  });

  it("flags two selected classes in the same slot as a conflict", () => {
    const entry = entryFor(
      agenda(4, {
        selectedClassIds: conflictingClassIds,
        userSelections: conflictingUserSelections,
      }),
      lessonSlots[4].id
    );
    expect(entry).toMatchObject({ kind: "selected", hasConflict: true });
  });

  it("filters the options by grade", () => {
    // Sunday's first lesson class (class-0-0) is for grade 1 only.
    const entry = entryFor(agenda(0, { userGrade: 6 }), lessonSlots[0].id);
    expect(entry.kind).toBe("empty");
  });
});

describe("classesInCell", () => {
  const cell = (overrides: Partial<Parameters<typeof classesInCell>[0]> = {}) =>
    classesInCell({
      day: 0,
      timeSlotId: lessonSlots[0].id,
      weeklySchedule: mockWeeklySchedule,
      selectedClassIds: [],
      ...overrides,
    }).map(c => c.id);

  it("lists the classes offered in one day and slot", () => {
    expect(cell()).toEqual(["class-0-0"]);
  });

  it("is empty for a slot with no classes", () => {
    expect(cell({ day: 3, timeSlotId: lessonSlots[5].id })).toEqual([]);
  });

  it("filters by grade", () => {
    expect(cell({ userGrade: 6 })).toEqual([]);
    expect(cell({ userGrade: 1 })).toEqual(["class-0-0"]);
  });

  it("filters by the child's group, but keeps a selected class", () => {
    const grouped = {
      ...mockWeeklySchedule,
      0: {
        ...mockWeeklySchedule[0],
        [lessonSlots[0].id]: [
          { ...mockWeeklySchedule[0][lessonSlots[0].id][0], groupNumber: 2 },
        ],
      },
    };
    expect(cell({ weeklySchedule: grouped, childGroupNumber: 1 })).toEqual([]);
    expect(cell({ weeklySchedule: grouped, childGroupNumber: 2 })).toEqual([
      "class-0-0",
    ]);
    expect(
      cell({
        weeklySchedule: grouped,
        childGroupNumber: 1,
        selectedClassIds: ["class-0-0"],
      })
    ).toEqual(["class-0-0"]);
    // No group known: no group filter.
    expect(cell({ weeklySchedule: grouped })).toEqual(["class-0-0"]);
  });
});

// One staff member's week: every lesson is a selected card; there is no
// grade, group or override, and nothing to pick.
describe("buildStaffDayAgenda", () => {
  const staffView = staffWeekView;
  const week = (view: StaffView = staffView) =>
    [0, 1, 2, 3, 4].map(day => buildStaffDayAgenda(day, mockTimeSlots, view));

  it("has one entry per time slot, in start-time order", () => {
    const entries = week()[0];
    expect(entries).toHaveLength(mockTimeSlots.length);
    const starts = entries.map(e => e.timeSlot.startTime);
    expect(starts).toEqual([...starts].sort());
  });

  it("shows each lesson as a selected row", () => {
    const entries = week()[0];
    const first = entryFor(entries, lessonSlots[0].id);
    expect(first.kind).toBe("selected");
    expect(first.kind === "selected" && first.classes.map(c => c.id)).toEqual([
      "class-0-0",
    ]);
  });

  it("flags two lessons in one slot as a conflict", () => {
    const clash = week()
      .flat()
      .filter(e => e.kind === "selected" && e.classes.length > 1);
    expect(clash.length).toBeGreaterThan(0);
    expect(clash.every(e => e.kind === "selected" && e.hasConflict)).toBe(true);
  });

  it("keeps breaks and an empty lesson slot as gaps", () => {
    const kinds = new Set(
      week()
        .flat()
        .map(e => e.kind)
    );
    expect(kinds).toContain("nonLesson");
    expect(kinds).toContain("empty");
  });

  it("never offers an unselected row", () => {
    expect(
      week()
        .flat()
        .some(e => e.kind === "unselected")
    ).toBe(false);
  });

  it("an empty week is only gaps", () => {
    const kinds = new Set(
      week(EMPTY_STAFF_VIEW)
        .flat()
        .map(e => e.kind)
    );
    expect(kinds).toEqual(new Set(["nonLesson", "empty"]));
  });
});
