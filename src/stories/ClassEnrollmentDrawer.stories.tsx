import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import ClassEnrollmentDrawer from "../components/ClassEnrollmentDrawer";
import { scheduleApi } from "@/services/api";
import { StaffScheduleService } from "@/services/staffScheduleService";
import type { ClassWithTimeSlot, EnrolledChild, TimeSlot } from "@/types";
import { mockStudents } from "./fixtures/studentFixtures";
import { StubbedApis } from "./fixtures/stubApis";

// Note: ClassEnrollmentDrawer fetches its roster internally via
// scheduleApi.getClassEnrolledChildren (a real Supabase call). The first two
// stories do not stub it, so they show the drawer's header/loading shell: the
// fetch fails (or hangs) and the drawer shows its loading/error state.
// RosterSheet swaps the fetch for fixtures (StubbedApis) and shows a
// populated roster.
const meta: Meta<typeof ClassEnrollmentDrawer> = {
  title: "Components/ClassEnrollmentDrawer",
  component: ClassEnrollmentDrawer,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

const mockTimeSlot: TimeSlot = {
  id: "1",
  name: "שיעור ראשון",
  startTime: "09:15",
  endTime: "09:55",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
};

const mockClassInfo: ClassWithTimeSlot = {
  id: "class-1",
  title: "מתמטיקה",
  description:
    "שיעור מתמטיקה מתקדם לכיתה ג. נלמדות פעולות חשבון, גיאומטריה בסיסית ופתרון בעיות.",
  teacher: "מורה שרה כהן",
  slots: [{ dayOfWeek: 0, timeSlotId: "1", timeSlot: mockTimeSlot }],
  grades: [3],
  isMandatory: true,
  isDouble: false,
  groupNumber: null,
  trackNumber: null,
  room: "כיתה 301",
  scope: "test",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
};

// Wrapper component for interactive stories - the drawer is shown open, with
// no trigger button, since that's the only thing these stories demonstrate.
function DrawerWrapper(args: any) {
  const [open, setOpen] = useState(true);

  return (
    <ClassEnrollmentDrawer
      {...args}
      open={open}
      onClose={() => setOpen(false)}
    />
  );
}

export const Default: Story = {
  render: args => <DrawerWrapper {...args} />,
  args: {
    classInfo: mockClassInfo,
    onEdit: () => {},
    onDelete: () => {},
    onUpdated: () => {},
  },
};

export const NoClassSelected: Story = {
  render: args => <DrawerWrapper {...args} />,
  args: {
    classInfo: null,
    onEdit: () => {},
    onDelete: () => {},
    onUpdated: () => {},
  },
};

const roster: EnrolledChild[] = [
  ...mockStudents,
  {
    ...mockStudents[0],
    id: "student-long",
    firstName: "נועה-שרה-רחל-אביגיל",
    lastName: "לוי-כהן-אברהם-בן-דוד",
  },
].map(child => ({
  ...child,
  addedByUserId: "user-1",
  addedByFirstName: "אורית",
  addedByLastName: "שמש",
  addedByDisplayName: "אורית שמש",
  addedByAt: "2026-09-01T08:00:00Z",
}));

// The roster on a phone (ADR 0007): a bottom sheet with the class details,
// the search box and the students. The fetches are stubbed.
export const RosterSheet: Story = {
  tags: ["visual-mobile"],
  parameters: { layout: "fullscreen", mode: "mobile" },
  render: args => (
    <StubbedApis
      patches={[
        [scheduleApi, "getClassEnrolledChildren", async () => roster],
        [StaffScheduleService, "getStaffMembers", async () => []],
      ]}>
      <DrawerWrapper {...args} />
    </StubbedApis>
  ),
  args: {
    classInfo: mockClassInfo,
    onEdit: () => {},
    onDelete: () => {},
    onUpdated: () => {},
  },
};
