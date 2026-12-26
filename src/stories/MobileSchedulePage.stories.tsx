import type { Meta, StoryObj } from "@storybook/react";
import { userEvent, waitFor, within } from "@storybook/testing-library";
import { useState } from "react";
import { MobileScheduleView } from "../pages/schedule/MobileScheduleView";
import { buildDayAgenda } from "../pages/schedule/dayAgenda";
import { scheduleCapabilities } from "../pages/schedule/scheduleCapabilities";
import {
  SlotPickerDrawer,
  type PickedSlot,
} from "../pages/schedule/SlotPickerDrawer";
import type { Child } from "@/types";
import { MobileShell } from "./fixtures/mobileShell";
import { mockChildAuth } from "./fixtures/mockAuth";
import {
  buildUserSelections,
  conflictingClassIds,
  conflictingUserSelections,
  mockClasses,
  mockOverrides,
  mockTimeSlots,
  mockUserSelections,
  mockWeeklySchedule,
  selectedClassIds,
} from "./fixtures/scheduleFixtures";

// One selected class in every lesson slot of every day (the first class
// offered there), so each day shows a full column of class cards.
const fullDayIds = (() => {
  const seen = new Set<string>();
  return mockClasses
    .filter(cls => {
      const keys = cls.slots.map(s => `${s.dayOfWeek}-${s.timeSlotId}`);
      if (keys.some(k => seen.has(k))) return false;
      keys.forEach(k => seen.add(k));
      return true;
    })
    .map(cls => cls.id);
})();

const child = (id: string, firstName: string, grade: number): Child => ({
  id,
  firstName,
  lastName: "כהן",
  grade,
  groupNumber: null,
  trackNumber: null,
  scope: "test",
  createdBy: null,
  createdByName: null,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
});

const children = [child("c1", "נועה", 2), child("c2", "איתי", 4)];

// The real page layout (MobileScheduleView) inside the real mobile shell,
// fed from fixtures instead of useChildScheduleController.
const meta: Meta<typeof MobileScheduleView> = {
  title: "Pages/Schedule/Mobile",
  tags: ["visual-mobile"],
  component: MobileScheduleView,
  args: {
    caps: scheduleCapabilities("mobile"),
    // 2026-10-06 is a Tuesday.
    now: new Date(2026, 9, 6, 9, 0),
    userChildren: children,
    selectedChild: children[0],
    childrenLoading: false,
    canManageChildren: true,
    canPickSchedule: true,
    viewCommitted: true,
    viewStatus: "committed",
    pageLoading: false,
    scheduleGridLoading: false,
    loading: false,
    error: null,
    entriesForDay: day =>
      buildDayAgenda({
        day,
        timeSlots: mockTimeSlots,
        weeklySchedule: mockWeeklySchedule,
        selectedClassIds,
        userSelections: mockUserSelections,
        overrides: mockOverrides,
      }),
    setViewCommitted: () => {},
    handleRefresh: () => {},
    handleParentChildAdded: () => {},
    handleParentChildSelect: () => {},
  },
  render: args => <MobileShell page={<MobileScheduleView {...args} />} />,
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "mobile2" },
  },
};

export default meta;
type Story = StoryObj<typeof MobileScheduleView>;

/** A parent with two children: tabs, then the week strip with no gap. */
export const ParentWithTwoChildren: Story = {};

/** A child user (or a parent of one child) sees no child tabs. */
export const SingleChild: Story = {
  args: { userChildren: [children[0]], canManageChildren: false },
};

/** A child user: their own schedule, no child tabs, the draft/committed
 * switch on top (committed first, read only). */
export const ChildOwnSchedule: Story = {
  args: { userChildren: [children[0]], canManageChildren: false },
  render: args => (
    <MobileShell auth={mockChildAuth} page={<MobileScheduleView {...args} />} />
  ),
};

/** No child chosen: the alert sits between the tabs and nothing else. */
export const NoChildSelected: Story = { args: { selectedChild: null } };

export const Loading: Story = { args: { pageLoading: true } };

/** A selected child with a class in every lesson slot: the card layout. */
export const SelectedChildFullDay: Story = {
  args: {
    entriesForDay: day =>
      buildDayAgenda({
        day,
        timeSlots: mockTimeSlots,
        weeklySchedule: mockWeeklySchedule,
        selectedClassIds: fullDayIds,
        userSelections: buildUserSelections(fullDayIds),
        overrides: [],
      }),
  },
};

/** On Friday (and Saturday) the page opens on the coming Sunday. */
export const FridayOpensSunday: Story = {
  // 2026-10-09 is a Friday.
  args: { now: new Date(2026, 9, 9, 9, 0) },
};

/** Thursday has two selected classes in the same slot: a conflict. */
export const Conflict: Story = {
  args: {
    // 2026-10-08 is a Thursday.
    now: new Date(2026, 9, 8, 9, 0),
    entriesForDay: day =>
      buildDayAgenda({
        day,
        timeSlots: mockTimeSlots,
        weeklySchedule: mockWeeklySchedule,
        selectedClassIds: conflictingClassIds,
        userSelections: conflictingUserSelections,
        overrides: [],
      }),
  },
};

/** Layer 6: lesson rows open the class-selection sheet (a tap on a row). */
const noop = () => {};

/** Lesson rows are tappable: a chevron and a 44px row; breaks stay plain. */
export const TappableRows: Story = { args: { onSlotTap: noop } };

/** A conflicting row says why in text, not only in colour. */
export const TappableConflictRow: Story = {
  args: {
    onSlotTap: noop,
    // 2026-10-08 is a Thursday.
    now: new Date(2026, 9, 8, 9, 0),
    entriesForDay: day =>
      buildDayAgenda({
        day,
        timeSlots: mockTimeSlots,
        weeklySchedule: mockWeeklySchedule,
        selectedClassIds: conflictingClassIds,
        userSelections: conflictingUserSelections,
        overrides: [],
      }),
  },
};

// The page's wiring (MobileSchedulePage): the picked slot, the saved
// classes in state, and the sheet over the day list.
const PickingPage: React.FC<{
  args: React.ComponentProps<typeof MobileScheduleView>;
  initialIds: string[];
}> = ({ args, initialIds }) => {
  const [ids, setIds] = useState(initialIds);
  const [picked, setPicked] = useState<PickedSlot | null>(null);
  const [open, setOpen] = useState(false);
  const selections = buildUserSelections(ids);
  return (
    <>
      <MobileShell
        page={
          <MobileScheduleView
            {...args}
            entriesForDay={day =>
              buildDayAgenda({
                day,
                timeSlots: mockTimeSlots,
                weeklySchedule: mockWeeklySchedule,
                selectedClassIds: ids,
                userSelections: selections,
                overrides: [],
              })
            }
            onSlotTap={(day, timeSlot) => {
              setPicked({ day, timeSlot });
              setOpen(true);
            }}
          />
        }
      />
      <SlotPickerDrawer
        slot={picked}
        open={open}
        onClose={() => setOpen(false)}
        weeklySchedule={mockWeeklySchedule}
        timeSlots={mockTimeSlots}
        selectedClassIds={ids}
        userSelections={selections}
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

const tapRow = async (canvasElement: HTMLElement, selector: string) => {
  const row = await waitFor(() => {
    const el = canvasElement
      .querySelector(selector)
      ?.closest<HTMLElement>(".day-agenda-cell--tap");
    if (!el) throw new Error("row not found");
    return el;
  });
  await userEvent.click(row);
  await within(document.body).findByRole("button", { name: /אישור/ });
};

/** A tap on a row with classes on offer: the sheet opens over the list. */
export const PickingSheetOpen: Story = {
  parameters: { mode: "mobile" },
  render: args => <PickingPage args={args} initialIds={selectedClassIds} />,
  play: async ({ canvasElement }) => {
    await tapRow(canvasElement, ".schedule-cell.multiple");
  },
};

/** The draft view: the banner under the switch, rows open the sheet. */
export const ParentDraftView: Story = {
  parameters: { mode: "mobile" },
  args: { viewCommitted: false, viewStatus: "draft" },
  render: args => <PickingPage args={args} initialIds={selectedClassIds} />,
};

/** Thursday's conflicting row: the sheet lists both saved classes. */
export const PickingConflictDay: Story = {
  parameters: { mode: "mobile" },
  args: { now: new Date(2026, 9, 8, 9, 0) },
  render: args => <PickingPage args={args} initialIds={conflictingClassIds} />,
  play: async ({ canvasElement }) => {
    await tapRow(canvasElement, ".schedule-cell.conflict");
  },
};
