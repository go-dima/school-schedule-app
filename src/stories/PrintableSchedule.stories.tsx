import type { Meta, StoryObj } from "@storybook/react";
import PrintableSchedule from "../components/PrintableSchedule";
import {
  mockTimeSlots,
  mockWeeklySchedule,
  selectedClassIds,
  withMorningMeetingWeeklySchedule,
  morningMeetingSelected,
} from "./fixtures/scheduleFixtures";
import { GetGradeName } from "../utils/grades";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

// Renders the same markup/CSS used inside the print popup window, so the
// print layout and colors can be inspected and tweaked here directly instead
// of opening a real print dialog.
const childTitle = t("schedule.print.childTitle", {
  firstName: "נועה",
  lastName: "כהן",
  grade: GetGradeName(4),
});

const meta: Meta<typeof PrintableSchedule> = {
  title: "Components/PrintableSchedule",
  component: PrintableSchedule,
  // Required by every story; none of them shows overrides.
  args: { overrides: [] },
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: childTitle,
    grade: 4,
    timeSlots: mockTimeSlots,
    weeklySchedule: mockWeeklySchedule,
    selectedClasses: selectedClassIds,
  },
};

export const NoSelections: Story = {
  args: {
    title: childTitle,
    grade: 4,
    timeSlots: mockTimeSlots,
    weeklySchedule: mockWeeklySchedule,
    selectedClasses: [],
  },
};

// Staff View print: no grade filter, every class in the feed is shown.
export const StaffView: Story = {
  args: {
    title: t("schedule.print.staffTitle", { name: "דנה" }),
    timeSlots: mockTimeSlots,
    weeklySchedule: mockWeeklySchedule,
    selectedClasses: selectedClassIds,
  },
};

// A selected Class on Sunday's מפגש בוקר grows that row; the other days'
// label cells stretch to fill it instead of sitting at the top.
export const MeetingSlotClass: Story = {
  args: {
    title: childTitle,
    grade: 4,
    timeSlots: mockTimeSlots,
    weeklySchedule: withMorningMeetingWeeklySchedule,
    selectedClasses: morningMeetingSelected,
  },
};
