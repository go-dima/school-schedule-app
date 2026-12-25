import type { Meta, StoryObj } from "@storybook/react";
import { ScheduleOverrideModal } from "../components/ScheduleOverrideModal";
import { StaffScheduleService } from "@/services/staffScheduleService";
import { mockTimeSlots } from "./fixtures/scheduleFixtures";
import { StubbedApis } from "./fixtures/stubApis";

// The one-off lesson dialog (the schedule page's override flow), opened on a
// phone (ADR 0007): a bottom sheet with the buttons pinned to the bottom.
// The staff list is stubbed; submitting is not wired.
const meta: Meta<typeof ScheduleOverrideModal> = {
  title: "Components/ScheduleOverrideModal",
  component: ScheduleOverrideModal,
  tags: ["visual-mobile"],
  parameters: { layout: "fullscreen", mode: "mobile" },
  decorators: [
    Story => (
      <StubbedApis
        patches={[[StaffScheduleService, "getStaffMembers", async () => []]]}>
        <Story />
      </StubbedApis>
    ),
  ],
  args: {
    open: true,
    editingOverride: null,
    overrideDay: 1,
    overrideTimeSlotId: mockTimeSlots[1].id,
    childId: "student-1",
    timeSlots: mockTimeSlots,
    loading: false,
    onSubmit: async () => {},
    onCancel: () => {},
    onDelete: async () => {},
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const NewOneOffLessonSheet: Story = {};
