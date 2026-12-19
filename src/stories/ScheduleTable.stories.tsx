import type { Meta, StoryObj } from "@storybook/react";
import ScheduleTable from "../components/ScheduleTable";
import {
  mockTimeSlots,
  mockClasses,
  mockWeeklySchedule,
  selectedClassIds,
  mockUserSelections,
  conflictingClassIds,
  conflictingUserSelections,
  mockOverrides,
  morningMeetingClass,
  withMorningMeeting,
  withMorningMeetingWeeklySchedule,
  morningMeetingSelected,
  staffWeekClasses,
  staffWeekWeeklySchedule,
  staffWeekSelectedIds,
  staffWeekUserSelections,
} from "./fixtures/scheduleFixtures";

const meta: Meta<typeof ScheduleTable> = {
  title: "Components/ScheduleTable",
  component: ScheduleTable,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    timeSlots: mockTimeSlots,
    classes: mockClasses,
    weeklySchedule: mockWeeklySchedule,
    canSelectClasses: false,
    canViewClasses: true,
  },
};

export const WithSelection: Story = {
  args: {
    timeSlots: mockTimeSlots,
    classes: mockClasses,
    weeklySchedule: mockWeeklySchedule,
    selectedClasses: selectedClassIds,
    userSelections: mockUserSelections,
    canSelectClasses: true,
    canViewClasses: true,
    showEnrollmentCount: true,
    onClassSelect: (classId: string) => console.log("Select class:", classId),
    onClassUnselect: (classId: string) =>
      console.log("Unselect class:", classId),
  },
};

export const WithConflict: Story = {
  args: {
    timeSlots: mockTimeSlots,
    classes: mockClasses,
    weeklySchedule: mockWeeklySchedule,
    selectedClasses: conflictingClassIds,
    userSelections: conflictingUserSelections,
    canSelectClasses: true,
    canViewClasses: true,
    showEnrollmentCount: true,
    onClassSelect: (classId: string) => console.log("Select class:", classId),
    onClassUnselect: (classId: string) =>
      console.log("Unselect class:", classId),
  },
};

export const FilteredByGrade: Story = {
  args: {
    timeSlots: mockTimeSlots,
    classes: mockClasses,
    weeklySchedule: mockWeeklySchedule,
    userGrade: 3,
    canSelectClasses: true,
    canViewClasses: true,
  },
};

export const EmptySchedule: Story = {
  args: {
    timeSlots: mockTimeSlots,
    classes: [],
    weeklySchedule: {},
    canSelectClasses: false,
  },
};

// How a staff member sees the grid once a child is selected: fixed slots
// (breaks/meetings, which never open the normal selection drawer) get a "+"
// override affordance that only appears on hover, anchored to the left edge
// of the cell footer. Three overrides are pre-placed: one on an ordinary
// unselected lesson slot, one on a break, and one on the same slot as an
// already-selected mandatory (double-lesson) class -- demonstrating that an
// override replaces the catalog card entirely rather than stacking next to
// it, even when that class is mandatory/selected. Opening that slot's
// drawer still shows the override first, with an inline delete.
export const StaffOverrides: Story = {
  args: {
    timeSlots: mockTimeSlots,
    classes: mockClasses,
    weeklySchedule: mockWeeklySchedule,
    selectedClasses: selectedClassIds,
    userSelections: mockUserSelections,
    canSelectClasses: true,
    canViewClasses: true,
    canCreateOverride: true,
    overrides: mockOverrides,
    onCreateOverride: (timeSlotId: string, dayOfWeek: number) =>
      console.log("Create override:", { timeSlotId, dayOfWeek }),
    onOverrideClick: override => console.log("Edit override:", override),
    onOverrideDelete: override => console.log("Delete override:", override),
    onClassSelect: (classId: string) => console.log("Select class:", classId),
    onClassUnselect: (classId: string) =>
      console.log("Unselect class:", classId),
  },
};

// A Class on a meeting slot (מפגש בוקר), selected for the child by staff on
// Sunday: the class card replaces the slot's label there and the row grows
// to fit it, while the other days keep the compact label. Staff can click
// any מפגש בוקר cell to select or deselect.

export const MeetingSlotClass: Story = {
  args: {
    timeSlots: mockTimeSlots,
    classes: withMorningMeeting,
    weeklySchedule: withMorningMeetingWeeklySchedule,
    selectedClasses: morningMeetingSelected,
    userSelections: [
      ...mockUserSelections,
      {
        ...mockUserSelections[0],
        id: `selection-${morningMeetingClass.id}`,
        classId: morningMeetingClass.id,
        class: morningMeetingClass,
      },
    ],
    canSelectClasses: true,
    canViewClasses: true,
    canAssignNonLessonSlots: true,
    onClassSelect: (classId: string) => console.log("Select class:", classId),
    onClassUnselect: (classId: string) =>
      console.log("Unselect class:", classId),
  },
};

// A staff member's week as Staff View shows it: view only, every lesson a
// full card with its enrollment count. Some cells hold more than one card:
// Tuesday's last slot has the double lesson's continuation card plus another
// lesson, Thursday has two lessons in one slot (flagged as a conflict), and
// Sunday's last slot has the "N lessons" card. Every row grows to fit its
// cards; none spills into the row below.
export const StaffWeek: Story = {
  args: {
    timeSlots: mockTimeSlots,
    classes: staffWeekClasses,
    weeklySchedule: staffWeekWeeklySchedule,
    selectedClasses: staffWeekSelectedIds,
    userSelections: staffWeekUserSelections,
    canSelectClasses: false,
    canViewClasses: false,
    showEnrollmentCount: true,
  },
};
