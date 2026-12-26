// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../utils/i18n";
import type React from "react";
import he from "@/locales/he.json";
import type { ClassWithTimeSlot, TimeSlot } from "@/types";
import { stubMatchMedia } from "../testUtils/antdDom";

vi.mock("@/services/supabase", () => ({ supabase: {} }));

const { default: ClassSelectionCard } = await import("./ClassSelectionCard");

const slot: TimeSlot = {
  id: "ts-1",
  name: "שיעור ראשון",
  startTime: "09:10",
  endTime: "09:50",
  createdAt: "",
  updatedAt: "",
};

const cls = {
  id: "c1",
  title: "מתמטיקה",
  description: "",
  teacher: "אורית שמש",
  slots: [{ dayOfWeek: 0, timeSlotId: "ts-1", timeSlot: slot }],
  grades: [3],
  isMandatory: false,
  isDouble: false,
  groupNumber: null,
  trackNumber: null,
  room: "",
  scope: "prod",
  createdAt: "",
  updatedAt: "",
} as ClassWithTimeSlot;

const card = (
  props: Partial<React.ComponentProps<typeof ClassSelectionCard>>
) =>
  render(
    <ClassSelectionCard
      cls={cls}
      isSelected={false}
      isLocked={false}
      hasConflict={false}
      canSelectClasses
      onToggle={() => {}}
      allTimeSlots={[slot]}
      {...props}
    />
  );

describe("ClassSelectionCard lock reason", () => {
  beforeAll(stubMatchMedia);
  afterEach(cleanup);

  it("shows no reason text by default", () => {
    card({ isLocked: true });
    expect(
      screen.queryByText(he.schedule.drawer.lockedClassUnselectableTooltip)
    ).toBeNull();
  });

  it("shows why a locked class cannot be picked, with showReason", () => {
    card({ isLocked: true, showReason: true });
    expect(
      screen.getByText(he.schedule.drawer.lockedClassUnselectableTooltip)
    ).toBeTruthy();
  });

  it("shows why a locked selected class cannot be removed, with showReason", () => {
    card({ isLocked: true, isSelected: true, showReason: true });
    expect(
      screen.getByText(he.schedule.drawer.lockedClassTooltip)
    ).toBeTruthy();
  });

  it("shows no reason for an unlocked class", () => {
    card({ showReason: true });
    expect(
      screen.queryByText(he.schedule.drawer.lockedClassUnselectableTooltip)
    ).toBeNull();
  });
});
