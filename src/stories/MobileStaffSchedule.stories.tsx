import type { Meta, StoryObj } from "@storybook/react";
import { userEvent, waitFor, within } from "@storybook/testing-library";
import { useState } from "react";
import { AllChildrenProvider } from "../contexts/AllChildrenContext";
import { childrenApi } from "@/services/api";
import {
  EMPTY_STAFF_VIEW,
  type StaffView,
} from "@/services/staffScheduleService";
import { MobileStaffScheduleView } from "../pages/schedule/MobileStaffScheduleView";
import {
  buildDayAgenda,
  buildStaffDayAgenda,
} from "../pages/schedule/dayAgenda";
import {
  SlotPickerDrawer,
  type PickedSlot,
} from "../pages/schedule/SlotPickerDrawer";
import type { ScheduleTab } from "../pages/schedule/scheduleView";
import { staffKeyToParam } from "../utils/staffKey";
import type { StaffMember } from "@/types";
import type { AuthContextType } from "../contexts/AuthContextObject";
import { MobileShell } from "./fixtures/mobileShell";
import { mockAdminAuth, mockStaffAuth } from "./fixtures/mockAuth";
import {
  buildUserSelections,
  mockOverrides,
  mockTimeSlots,
  mockUserSelections,
  mockWeeklySchedule,
  selectedClassIds,
  staffWeekView,
} from "./fixtures/scheduleFixtures";
import { StubbedApis } from "./fixtures/stubApis";
import { mockStudents } from "./fixtures/studentFixtures";

// The staff and admin mobile Schedule page: the real layout
// (MobileStaffScheduleView) in the real mobile shell, signed in as staff,
// fed from fixtures. The tab and the picks are story state, so the tabs and
// pickers work when clicked. RTL: students renders rightmost, then my
// schedule, then staff, with refresh at the far left end of the bar.

const MEMBERS: StaffMember[] = [
  { key: { kind: "user", id: "user-1" }, label: "אורית שמש", teaches: true },
  { key: { kind: "user", id: "user-2" }, label: "מירב אלון", teaches: true },
  { key: { kind: "name", name: "עידו כץ" }, label: "עידו כץ", teaches: false },
];

type HarnessProps = Omit<
  React.ComponentProps<typeof MobileStaffScheduleView>,
  "entriesForDay"
> & {
  /** The staff week shown on the my schedule and staff tabs. */
  staffWeek?: StaffView;
  /** The students tab's saved classes (default: the fixture's). */
  savedIds?: string[];
  auth?: AuthContextType;
};

// `tab`, `students.selectedId` and `staff.selected` seed the state; the
// harness owns them from then on. The week follows the tab: a child's
// schedule on students, a staff member's week on the other two.
const Harness = ({
  staffWeek = staffWeekView,
  savedIds,
  auth: _auth,
  ...args
}: HarnessProps) => {
  const [tab, setTab] = useState<ScheduleTab>(args.tab);
  const [studentId, setStudentId] = useState(args.students.selectedId);
  const [staffParam, setStaffParam] = useState(args.staff.selected);
  return (
    <MobileStaffScheduleView
      {...args}
      tab={tab}
      onTabChange={setTab}
      students={{
        ...args.students,
        selectedId: studentId,
        onSelect: setStudentId,
      }}
      staff={{ ...args.staff, selected: staffParam, onSelect: setStaffParam }}
      entriesForDay={day =>
        tab === "student"
          ? buildDayAgenda({
              day,
              timeSlots: mockTimeSlots,
              weeklySchedule: mockWeeklySchedule,
              selectedClassIds: savedIds ?? selectedClassIds,
              userSelections: savedIds
                ? buildUserSelections(savedIds)
                : mockUserSelections,
              overrides: savedIds ? [] : mockOverrides,
            })
          : buildStaffDayAgenda(day, mockTimeSlots, staffWeek)
      }
    />
  );
};

const meta: Meta<typeof Harness> = {
  title: "Pages/Schedule/MobileStaff",
  tags: ["visual-mobile"],
  component: Harness,
  args: {
    // 2026-10-06 is a Tuesday: the staff week's clash is on Tuesday.
    now: new Date(2026, 9, 6, 9, 0),
    tabs: ["student", "mine", "staff"],
    tab: "mine",
    onTabChange: () => {},
    pageLoading: false,
    gridLoading: false,
    loading: false,
    onRefresh: () => {},
    error: null,
    students: {
      list: mockStudents,
      selectedId: null,
      loading: false,
      onSelect: () => {},
      onAdd: () => {},
    },
    staff: {
      members: MEMBERS,
      loading: false,
      selected: undefined,
      onSelect: () => {},
    },
  },
  render: args => (
    <StubbedApis
      patches={[[childrenApi, "getAllChildren", async () => mockStudents]]}>
      <MobileShell
        auth={args.auth ?? mockStaffAuth}
        page={
          <AllChildrenProvider>
            <Harness {...args} />
          </AllChildrenProvider>
        }
        path="/schedule"
      />
    </StubbedApis>
  ),
  parameters: {
    layout: "fullscreen",
    mode: "mobile",
    viewport: { defaultViewport: "mobile2" },
  },
};

export default meta;
type Story = StoryObj<typeof Harness>;

const studentPicked = (selectedId: string) => ({
  list: mockStudents,
  selectedId,
  loading: false,
  onSelect: () => {},
  onAdd: () => {},
});
const staffPicked = (selected: string | undefined, loading = false) => ({
  members: MEMBERS,
  loading,
  selected,
  onSelect: () => {},
});

// --- My schedule: the default tab for staff ---

/** The signed-in staff member's own week: plain rows, no picker. The
 * Tuesday clash shows on Tuesday's last row. */
export const MySchedule: Story = {};

/** A staff member with no lessons: the rows read "אין שיעורים". */
export const MyScheduleNoLessons: Story = {
  args: { staffWeek: EMPTY_STAFF_VIEW },
};

export const MyScheduleLoading: Story = {
  args: { gridLoading: true, loading: true },
};

export const MyScheduleError: Story = {
  args: {
    error: "Failed to load the staff schedule",
    staffWeek: EMPTY_STAFF_VIEW,
  },
};

// --- Students ---

/** The students tab with nobody picked: the picker and a prompt. */
export const StudentsNoneSelected: Story = { args: { tab: "student" } };

/** A picked student's week: plain rows (no `onSlotTap`, as for a viewer who
 * may not pick, e.g. an admin). */
export const StudentSelected: Story = {
  args: { tab: "student", students: studentPicked("student-3") },
};

/** The same for a viewer who may pick (staff): lesson rows are buttons. */
export const StudentSelectedTappable: Story = {
  args: {
    tab: "student",
    students: studentPicked("student-3"),
    onSlotTap: () => {},
  },
};

/** The student's week failed to load: the error above an empty week. */
export const StudentsError: Story = {
  args: {
    tab: "student",
    students: studentPicked("student-3"),
    error: "Failed to load the schedule",
  },
};

export const StudentGridLoading: Story = {
  args: {
    tab: "student",
    students: studentPicked("student-3"),
    gridLoading: true,
    loading: true,
  },
};

// --- Staff ---

export const StaffNoneSelected: Story = { args: { tab: "staff" } };

/** Another member's week: plain rows, the Tuesday clash flagged. */
export const StaffSelected: Story = {
  args: { tab: "staff", staff: staffPicked(staffKeyToParam(MEMBERS[0].key)) },
};

/** The staff list still loading: the picker waits. */
export const StaffListLoading: Story = {
  args: { tab: "staff", staff: staffPicked(undefined, true) },
};

/** The member's week failed to load: the error above an empty week. */
export const StaffError: Story = {
  args: {
    tab: "staff",
    staff: staffPicked(staffKeyToParam(MEMBERS[0].key)),
    error: "Failed to load the staff schedule",
    staffWeek: EMPTY_STAFF_VIEW,
  },
};

export const StaffGridLoading: Story = {
  args: {
    tab: "staff",
    staff: staffPicked(staffKeyToParam(MEMBERS[0].key)),
    gridLoading: true,
    loading: true,
  },
};

// --- The tab bar ---

/** No display name: no my schedule tab, and the page opens on students. */
export const WithoutDisplayName: Story = {
  args: { tabs: ["student", "staff"], tab: "student" },
};

/** One tab only: the bar is hidden. */
export const SingleTab: Story = {
  args: {
    tabs: ["student"],
    tab: "student",
    students: studentPicked("student-3"),
  },
};

export const PageLoading: Story = { args: { pageLoading: true } };

/** The three tabs and refresh on the narrowest phone; a tap on staff
 * switches the tab. */
export const Narrow320: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      await within(canvasElement).findByRole("tab", { name: "צוות" })
    );
  },
};

// --- Picking and the read-only roles ---

// The page's wiring (MobileStaffSchedulePage): the picked slot, the saved
// classes in state, and the sheet over the day list.
const PickingHarness = (args: HarnessProps) => {
  const [ids, setIds] = useState(selectedClassIds);
  const [picked, setPicked] = useState<PickedSlot | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Harness
        {...args}
        savedIds={ids}
        onSlotTap={(day, timeSlot) => {
          setPicked({ day, timeSlot });
          setOpen(true);
        }}
      />
      <SlotPickerDrawer
        slot={picked}
        open={open}
        onClose={() => setOpen(false)}
        weeklySchedule={mockWeeklySchedule}
        timeSlots={mockTimeSlots}
        selectedClassIds={ids}
        userSelections={buildUserSelections(ids)}
        lockedClassIds={[]}
        draftPickedClassIds={[]}
        onSelect={async id => {
          setIds(prev => [...prev, id]);
          return true;
        }}
        onUnselect={async id => {
          setIds(prev => prev.filter(x => x !== id));
          return true;
        }}
      />
    </>
  );
};

/** Staff tap a lesson on a picked student: the class sheet opens over the
 * list (the committed schedule is theirs to edit). */
export const StudentPickingSheetOpen: Story = {
  args: { tab: "student", students: studentPicked("student-3") },
  render: args => (
    <StubbedApis
      patches={[[childrenApi, "getAllChildren", async () => mockStudents]]}>
      <MobileShell
        auth={mockStaffAuth}
        page={
          <AllChildrenProvider>
            <PickingHarness {...args} />
          </AllChildrenProvider>
        }
        path="/schedule"
      />
    </StubbedApis>
  ),
  play: async ({ canvasElement }) => {
    const row = await waitFor(() => {
      const el = canvasElement
        .querySelector(".schedule-cell.multiple")
        ?.closest<HTMLElement>(".day-agenda-cell--tap");
      if (!el) throw new Error("row not found");
      return el;
    });
    await userEvent.click(row);
    await within(document.body).findByRole("button", { name: /אישור/ });
  },
};

/** An admin (without the staff role) reads the students tab: plain rows,
 * nothing opens, as on the desktop page where only staff pick. The page has
 * no save target for them, so no picks load: each slot shows the classes on
 * offer for the grade (`savedIds: []`), not a student's schedule, and a
 * notice above the list says so. */
export const AdminStudentsTab: Story = {
  args: {
    // No display name: no my schedule tab.
    tabs: ["student", "staff"],
    tab: "student",
    students: { ...studentPicked("student-3"), offerOnly: true },
    savedIds: [],
    auth: mockAdminAuth,
  },
};
