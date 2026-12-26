import { describe, expect, it } from "vitest";
import type {
  ClassWithTimeSlot,
  ScheduleSelectionWithClass,
  TimeSlot,
} from "@/types";
import { replaceableConflicts } from "./slotPicker";

const slot = (id: string): TimeSlot => ({
  id,
  name: id,
  startTime: "09:00",
  endTime: "09:40",
  createdAt: "",
  updatedAt: "",
});
const S1 = slot("s1");
const S2 = slot("s2");

const make = (id: string, slots: TimeSlot[], isDouble = false) =>
  ({
    id,
    title: id,
    slots: slots.map(timeSlot => ({
      dayOfWeek: 0,
      timeSlotId: timeSlot.id,
      timeSlot,
    })),
    isDouble,
  }) as unknown as ClassWithTimeSlot;

const selection = (cls: ClassWithTimeSlot) =>
  ({
    id: `sel-${cls.id}`,
    classId: cls.id,
    class: cls,
  }) as ScheduleSelectionWithClass;

describe("replaceableConflicts", () => {
  it("flags a class that clashes with another slot, even when this slot already has a selection", () => {
    const saved = make("saved", [S1]);
    const elsewhere = make("elsewhere", [S2]);
    const doubleCandidate = make("double", [S1, S2], true);
    const conflicts = replaceableConflicts(
      [saved, doubleCandidate],
      [selection(saved), selection(elsewhere)],
      ["saved"],
      0,
      "s1"
    );
    expect(conflicts.map(c => c.id)).toEqual(["double"]);
  });

  it("never flags the slot's own selected class", () => {
    // A saved double lesson overlaps the selection in its second slot, but it
    // is the choice being edited: it must stay unmarkable.
    const savedDouble = make("saved", [S1, S2], true);
    const elsewhere = make("elsewhere", [S2]);
    const conflicts = replaceableConflicts(
      [savedDouble],
      [selection(savedDouble), selection(elsewhere)],
      ["saved"],
      0,
      "s1"
    );
    expect(conflicts).toEqual([]);
  });

  it("flags nothing when the other slots are free", () => {
    const saved = make("saved", [S1]);
    const candidate = make("candidate", [S1]);
    expect(
      replaceableConflicts(
        [saved, candidate],
        [selection(saved)],
        ["saved"],
        0,
        "s1"
      )
    ).toEqual([]);
  });

  it("flags a double lesson whose second slot is taken, with nothing saved here", () => {
    const elsewhere = make("elsewhere", [S2]);
    const doubleCandidate = make("double", [S1, S2], true);
    expect(
      replaceableConflicts(
        [doubleCandidate],
        [selection(elsewhere)],
        [],
        0,
        "s1"
      ).map(c => c.id)
    ).toEqual(["double"]);
  });
});
