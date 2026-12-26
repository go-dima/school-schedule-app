// @vitest-environment jsdom
import type React from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ConfigProvider } from "antd";
import "../../utils/i18n";
import he from "@/locales/he.json";
import { PrimitivesModeProvider } from "@/primitives";
import type { ClassWithTimeSlot, TimeSlot } from "@/types";
import { stubMatchMedia } from "../../testUtils/antdDom";

vi.mock("@/services/supabase", () => ({ supabase: {} }));

const { SlotPickerDrawer } = await import("./SlotPickerDrawer");
const { ScheduleService } = await import("@/services/scheduleService");

const slot = (id: string, start: string, end: string): TimeSlot => ({
  id,
  name: `שיעור ${id}`,
  startTime: start,
  endTime: end,
  createdAt: "",
  updatedAt: "",
});
const S1 = slot("s1", "09:00", "09:40");
const S2 = slot("s2", "09:40", "10:20");

const make = (id: string, title: string, slots: TimeSlot[], isDouble = false) =>
  ({
    id,
    title,
    description: "",
    teacher: "מורה",
    slots: slots.map(timeSlot => ({
      dayOfWeek: 0,
      timeSlotId: timeSlot.id,
      timeSlot,
    })),
    grades: [3],
    isMandatory: false,
    isDouble,
    groupNumber: null,
    trackNumber: null,
    room: "",
    scope: "prod",
    createdAt: "",
    updatedAt: "",
  }) as ClassWithTimeSlot;

const saved = make("saved", "מתמטיקה", [S1]);
const double = make("double", "אומנות", [S1, S2], true);
const elsewhere = make("elsewhere", "אנגלית", [S2]);
const weeklySchedule = ScheduleService.buildWeeklySchedule([
  saved,
  double,
  elsewhere,
]);
const selection = (cls: ClassWithTimeSlot) =>
  ({ id: cls.id, classId: cls.id, class: cls }) as never;

const mount = (props: Partial<React.ComponentProps<typeof SlotPickerDrawer>>) =>
  render(
    <ConfigProvider theme={{ token: { motion: false } }}>
      <PrimitivesModeProvider mode="mobile">
        <SlotPickerDrawer
          slot={{ day: 0, timeSlot: S1 }}
          open
          onClose={() => {}}
          weeklySchedule={weeklySchedule}
          timeSlots={[S1, S2]}
          selectedClassIds={["saved", "elsewhere"]}
          userSelections={[selection(saved), selection(elsewhere)]}
          lockedClassIds={[]}
          draftPickedClassIds={[]}
          onSelect={async () => true}
          onUnselect={async () => true}
          {...props}
        />
      </PrimitivesModeProvider>
    </ConfigProvider>
  );

const week = Array.from({ length: 10 }, (_, i) => `week-${i}`);

const buttonOf = (title: string) =>
  within(
    screen.getByText(title).closest<HTMLElement>(".class-selection-card")!
  ).getByRole("button");

describe("SlotPickerDrawer", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("renders nothing without a slot", () => {
    mount({ slot: null });
    expect(document.querySelector(".ant-drawer")).toBeNull();
  });

  it("offers the classes of the tapped slot only, as a confirm sheet", () => {
    mount({});
    expect(screen.getByText("מתמטיקה")).toBeTruthy();
    expect(screen.getByText("אומנות")).toBeTruthy();
    expect(screen.queryByText("אנגלית")).toBeNull();
    expect(document.querySelector(".ant-drawer-footer")).not.toBeNull();
  });

  it("blocks a replacement that clashes with another slot, but not the saved class", () => {
    mount({ selectedClassIds: ["saved", "elsewhere"] });
    expect(buttonOf("אומנות").hasAttribute("disabled")).toBe(true);
    expect(screen.getByText(he.schedule.drawer.timeConflictTitle)).toBeTruthy();
    expect(buttonOf("מתמטיקה").hasAttribute("disabled")).toBe(false);
  });

  it("with a week-wide selection, a replace only touches this slot's class", async () => {
    const other = make("other", "ספורט", [S1]);
    const onSelect = vi.fn(async () => true);
    const onUnselect = vi.fn(async () => true);
    mount({
      weeklySchedule: ScheduleService.buildWeeklySchedule([
        saved,
        other,
        elsewhere,
      ]),
      selectedClassIds: ["saved", "elsewhere", ...week],
      lockedClassIds: ["elsewhere"],
      onSelect,
      onUnselect,
    });
    // A locked class in another slot must not grey out this slot.
    expect(buttonOf("ספורט").hasAttribute("disabled")).toBe(false);
    fireEvent.click(buttonOf("ספורט"));
    fireEvent.click(
      within(
        document.querySelector<HTMLElement>(".ant-drawer-footer")!
      ).getAllByRole("button")[0]
    );
    await waitFor(() => expect(onSelect).toHaveBeenCalled());
    expect(onUnselect.mock.calls).toEqual([["saved"]]);
    expect(onSelect.mock.calls).toEqual([["other"]]);
  });
});
