// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ScheduleCapabilities } from "./scheduleCapabilities";
import { scheduleCapabilities } from "./scheduleCapabilities";
import { buildDayAgenda } from "./dayAgenda";
import { useChildDayView, type ChildDayViewSource } from "./useChildDayView";
import {
  mockOverrides,
  mockTimeSlots,
  mockUserSelections,
  mockWeeklySchedule,
  selectedClassIds,
} from "../../stories/fixtures/scheduleFixtures";

const source = (canSelect: boolean): ChildDayViewSource => ({
  catalog: { timeSlots: mockTimeSlots, weekly: mockWeeklySchedule },
  selection: {
    ids: selectedClassIds,
    schedule: mockUserSelections,
    draftIds: new Set<string>(),
    lockedIds: new Set<string>(),
    trackChild: { groupNumber: 2 },
    canSelect,
    select: async () => true,
    unselect: async () => true,
  },
  overrides: { list: mockOverrides },
  view: { grade: 3 },
});

const open: ScheduleCapabilities = {
  ...scheduleCapabilities("mobile"),
  canPickClasses: true,
};

const render = (canSelect: boolean, caps: ScheduleCapabilities) =>
  renderHook(() => useChildDayView(source(canSelect), caps)).result;

describe("useChildDayView", () => {
  it("builds a day's agenda from the child's schedule, grade and group", () => {
    const result = render(true, open);
    expect(result.current.entriesForDay(0)).toEqual(
      buildDayAgenda({
        day: 0,
        timeSlots: mockTimeSlots,
        weeklySchedule: mockWeeklySchedule,
        selectedClassIds,
        userSelections: mockUserSelections,
        overrides: mockOverrides,
        userGrade: 3,
        childGroupNumber: 2,
      })
    );
  });

  it("has no tap handler while the capability is off", () => {
    expect(
      render(true, { ...open, canPickClasses: false }).current.onSlotTap
    ).toBeUndefined();
  });

  it("the mobile capabilities allow picking", () => {
    expect(
      render(true, scheduleCapabilities("mobile")).current.onSlotTap
    ).toBeTypeOf("function");
  });

  it("has no tap handler when the viewer cannot edit this schedule", () => {
    expect(render(false, open).current.onSlotTap).toBeUndefined();
  });

  it("has a tap handler when both allow picking", () => {
    expect(render(true, open).current.onSlotTap).toBeTypeOf("function");
  });

  it("a tap sets the slot and opens the picker; closing keeps the slot", () => {
    const result = render(true, open);
    expect(result.current.pickerProps.open).toBe(false);
    expect(result.current.pickerProps.slot).toBeNull();

    act(() => result.current.onSlotTap?.(1, mockTimeSlots[0]));
    expect(result.current.pickerProps.open).toBe(true);
    expect(result.current.pickerProps.slot).toEqual({
      day: 1,
      timeSlot: mockTimeSlots[0],
    });

    act(() => result.current.pickerProps.onClose());
    expect(result.current.pickerProps.open).toBe(false);
    expect(result.current.pickerProps.slot?.day).toBe(1);
  });

  it("hands the sheet the child's picks and the explicit writes", () => {
    const { pickerProps } = render(true, open).current;
    expect(pickerProps.selectedClassIds).toBe(selectedClassIds);
    expect(pickerProps.userGrade).toBe(3);
    expect(pickerProps.childGroupNumber).toBe(2);
    expect(pickerProps.weeklySchedule).toBe(mockWeeklySchedule);
    expect(pickerProps.timeSlots).toBe(mockTimeSlots);
  });
});
