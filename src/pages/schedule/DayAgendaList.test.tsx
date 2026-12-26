// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../../utils/i18n";
import he from "@/locales/he.json";
import type { TimeSlot } from "@/types";
import { DayAgendaList } from "./DayAgendaList";
import { buildDayAgenda, type AgendaEntry } from "./dayAgenda";
import {
  conflictingClassIds,
  conflictingUserSelections,
  mockOverrides,
  mockTimeSlots,
  mockUserSelections,
  mockWeeklySchedule,
  selectedClassIds,
} from "../../stories/fixtures/scheduleFixtures";

const day = (
  n: number,
  extra: Partial<Parameters<typeof buildDayAgenda>[0]> = {}
) =>
  buildDayAgenda({
    day: n,
    timeSlots: mockTimeSlots,
    weeklySchedule: mockWeeklySchedule,
    selectedClassIds,
    userSelections: mockUserSelections,
    overrides: [],
    ...extra,
  });

const kinds = (entries: AgendaEntry[]) => new Set(entries.map(e => e.kind));

describe("DayAgendaList taps", () => {
  afterEach(cleanup);

  it("renders no buttons without a handler", () => {
    render(<DayAgendaList entries={day(0)} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("makes only lesson rows a button, with a handler", () => {
    // Sunday has selected, unselected, break/meeting rows (and an override
    // on its break row below).
    const entries = day(0, { overrides: mockOverrides });
    expect(kinds(entries)).toEqual(
      new Set(["selected", "unselected", "nonLesson", "overrides"])
    );
    render(<DayAgendaList entries={entries} onSlotTap={() => {}} />);
    const tappable = entries.filter(
      e => e.kind === "selected" || e.kind === "unselected"
    );
    expect(screen.getAllByRole("button")).toHaveLength(tappable.length);
  });

  it("an empty slot is not a button", () => {
    const entries = day(3);
    expect(kinds(entries).has("empty")).toBe(true);
    render(<DayAgendaList entries={entries} onSlotTap={() => {}} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBe(
      entries.filter(e => e.kind === "selected" || e.kind === "unselected")
        .length
    );
  });

  it("calls the handler with the row's time slot on click, Enter and Space", () => {
    const onSlotTap = vi.fn();
    const entries = day(0);
    render(<DayAgendaList entries={entries} onSlotTap={onSlotTap} />);
    const rows = entries.filter(
      e => e.kind === "selected" || e.kind === "unselected"
    );
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[0]);
    fireEvent.keyDown(buttons[1], { key: "Enter" });
    fireEvent.keyDown(buttons[2], { key: " " });
    fireEvent.keyDown(buttons[2], { key: "a" });
    expect(onSlotTap.mock.calls.map(([slot]: [TimeSlot]) => slot.id)).toEqual([
      rows[0].timeSlot.id,
      rows[1].timeSlot.id,
      rows[2].timeSlot.id,
    ]);
  });

  it("names each button by its time and content", () => {
    render(<DayAgendaList entries={day(0)} onSlotTap={() => {}} />);
    for (const button of screen.getAllByRole("button")) {
      expect(button.getAttribute("aria-label")).toMatch(/\d\d:\d\d/);
      expect(button.tabIndex).toBe(0);
    }
  });

  it("says why a row conflicts, in text, when rows can be tapped", () => {
    const entries = day(4, {
      selectedClassIds: conflictingClassIds,
      userSelections: conflictingUserSelections,
    });
    render(<DayAgendaList entries={entries} onSlotTap={() => {}} />);
    expect(screen.getByText(he.schedule.table.conflictTooltip)).toBeTruthy();
  });

  it("puts the conflict reason in the row's accessible name", () => {
    const entries = day(4, {
      selectedClassIds: conflictingClassIds,
      userSelections: conflictingUserSelections,
    });
    render(<DayAgendaList entries={entries} onSlotTap={() => {}} />);
    const names = screen
      .getAllByRole("button")
      .map(b => b.getAttribute("aria-label"));
    expect(
      names.filter(n => n?.includes(he.schedule.table.conflictTooltip))
    ).toHaveLength(1);
  });

  it("keeps a read-only list as it was: no conflict text", () => {
    const entries = day(4, {
      selectedClassIds: conflictingClassIds,
      userSelections: conflictingUserSelections,
    });
    render(<DayAgendaList entries={entries} />);
    expect(screen.queryByText(he.schedule.table.conflictTooltip)).toBeNull();
  });
});
