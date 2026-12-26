import type { Meta, StoryObj } from "@storybook/react";
import { userEvent, waitFor, within } from "@storybook/testing-library";
import { useState } from "react";
import he from "@/locales/he.json";
import ClassSelectionDrawer from "../components/ClassSelectionDrawer";
import type { TimeSlot, ClassWithTimeSlot } from "@/types";

const meta: Meta<typeof ClassSelectionDrawer> = {
  title: "Components/ClassSelectionDrawer",
  component: ClassSelectionDrawer,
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

const mockTimeSlot2: TimeSlot = {
  id: "2",
  name: "שיעור שני",
  startTime: "09:55",
  endTime: "10:35",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
};

const mockTimeSlots: TimeSlot[] = [mockTimeSlot, mockTimeSlot2];

const mockClasses: ClassWithTimeSlot[] = [
  {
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
  },
  {
    id: "class-2",
    title: "אנגלית",
    description:
      "שיעור אנגלית לכיתה ג - שיעור כפול. למידת אוצר מילים, דקדוק בסיסי וביטוי בכתב.",
    teacher: "מורה ג'ון סמית",
    slots: [
      { dayOfWeek: 0, timeSlotId: "1", timeSlot: mockTimeSlot },
      { dayOfWeek: 0, timeSlotId: "2", timeSlot: mockTimeSlot2 },
    ],
    grades: [3],
    isMandatory: false,
    isDouble: true,
    groupNumber: null,
    trackNumber: null,
    room: "מעבדת שפות",
    scope: "test",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "class-3",
    title: "אומנות",
    description: "שיעור אומנות יצירתי לכיתה ג. ציור, פיסול וביטוי אמנותי.",
    teacher: "מורה מיכל לוי",
    slots: [{ dayOfWeek: 0, timeSlotId: "1", timeSlot: mockTimeSlot }],
    grades: [3],
    isMandatory: false,
    isDouble: false,
    groupNumber: null,
    trackNumber: null,
    room: "אולם אומנות",
    scope: "test",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

// Wrapper component for interactive stories - the drawer is shown open, with
// no trigger button, since that's the only thing these stories demonstrate.
function DrawerWrapper(args: any) {
  const [open, setOpen] = useState(true);
  const [selectedClasses, setSelectedClasses] = useState<string[]>(
    args.selectedClasses || []
  );

  const handleClassSelect = (classId: string) => {
    setSelectedClasses(prev => [...prev, classId]);
  };

  const handleClassUnselect = (classId: string) => {
    setSelectedClasses(prev => prev.filter(id => id !== classId));
  };

  return (
    <ClassSelectionDrawer
      {...args}
      open={open}
      onClose={() => setOpen(false)}
      selectedClasses={selectedClasses}
      onClassSelect={handleClassSelect}
      onClassUnselect={handleClassUnselect}
      timeSlots={mockTimeSlots}
    />
  );
}

export const Default: Story = {
  render: args => <DrawerWrapper {...args} />,
  args: {
    timeSlot: mockTimeSlot,
    dayOfWeek: 0,
    classes: mockClasses,
    timeSlots: mockTimeSlots,
  },
};

// On a phone (ADR 0007) the drawer is a bottom sheet: a tap marks a class and
// "אישור" in the sticky footer saves it. The wrapper keeps the saved ids in
// state and lets a story say how the writes go.
type SaveBehavior = {
  /** Writes never finish (the Confirm button stays busy). */
  hang?: boolean;
  /** Selecting these class ids fails. */
  failSelectIds?: string[];
};

function SheetWrapper({
  hang,
  failSelectIds = [],
  ...args
}: SaveBehavior & Record<string, unknown>) {
  const [open, setOpen] = useState(true);
  const [saved, setSaved] = useState<string[]>(
    (args.selectedClasses as string[] | undefined) ?? []
  );
  const write = (fn: () => boolean) =>
    hang ? new Promise<boolean>(() => {}) : Promise.resolve(fn());
  return (
    <ClassSelectionDrawer
      {...(args as object as React.ComponentProps<typeof ClassSelectionDrawer>)}
      open={open}
      onClose={() => setOpen(false)}
      selectedClasses={saved}
      onClassSelect={id =>
        write(() => {
          if (failSelectIds.includes(id)) return false;
          setSaved(prev => [...prev, id]);
          return true;
        })
      }
      onClassUnselect={id =>
        write(() => {
          setSaved(prev => prev.filter(x => x !== id));
          return true;
        })
      }
      timeSlots={mockTimeSlots}
    />
  );
}

type SheetStory = Omit<Story, "args"> & {
  args: NonNullable<Story["args"]> & SaveBehavior;
};

// The child's classes in other slots of the week: the real `selectedClasses`
// is week-wide, and the sheet must edit only its own slot.
const savedElsewhere = ["class-1-1", "class-2-1", "class-3-1", "class-4-1"];

const sheetArgs = {
  timeSlot: mockTimeSlot,
  dayOfWeek: 0,
  classes: mockClasses,
  timeSlots: mockTimeSlots,
  canSelectClasses: true,
  selectedClasses: savedElsewhere,
};

const sheet = {
  tags: ["visual-mobile"],
  parameters: { layout: "fullscreen", mode: "mobile" },
  render: (args: Record<string, unknown>) => <SheetWrapper {...args} />,
} satisfies Partial<Story>;

// The sheet is a portal, so the play functions look in the whole document.
const tapCard = async (title: string) => {
  const heading = await within(document.body).findByText(title);
  const card = heading.closest<HTMLElement>(".class-selection-card")!;
  await userEvent.click(within(card).getByRole("button"));
};
// Bring the marked card into the sheet's view, so a snapshot shows the mark.
const showMarked = () =>
  document
    .querySelector(".class-selection-card.selected")
    ?.scrollIntoView({ block: "center" });
const tapConfirm = async () => {
  const footer = document.querySelector<HTMLElement>(".ant-drawer-footer")!;
  await userEvent.click(within(footer).getAllByRole("button")[0]);
};

export const DefaultSheet: Story = {
  ...sheet,
  args: sheetArgs,
};

/** A tap marks a class: it moves to the chosen list and Confirm is enabled. */
export const SheetMarked: Story = {
  ...sheet,
  args: sheetArgs,
  play: async () => {
    await tapCard("אומנות");
    showMarked();
  },
};

/** A saved class: Confirm is disabled until the choice changes. */
export const SheetSaved: Story = {
  ...sheet,
  args: { ...sheetArgs, selectedClasses: ["class-3", ...savedElsewhere] },
};

/** Another class tapped: it takes the mark, the saved one is let go. */
export const SheetReplace: Story = {
  ...sheet,
  args: { ...sheetArgs, selectedClasses: ["class-1", ...savedElsewhere] },
  play: async () => {
    await tapCard("אומנות");
    showMarked();
  },
};

/** A locked class says why in text, and its button is disabled. */
export const SheetLocked: Story = {
  ...sheet,
  args: { ...sheetArgs, lockedClassIds: ["class-1"] },
};

/** A locked chosen class cannot be removed or replaced: the rest grey out. */
export const SheetLockedChosen: Story = {
  ...sheet,
  args: {
    ...sheetArgs,
    selectedClasses: ["class-1", ...savedElsewhere],
    lockedClassIds: ["class-1"],
  },
};

/** A class that clashes with another slot: the alert, and no way to pick it. */
export const SheetConflict: Story = {
  ...sheet,
  args: { ...sheetArgs, conflictingClasses: [mockClasses[0]] },
};

/** A double lesson: its tag and both slots on the card. */
export const SheetDoubleLesson: Story = {
  ...sheet,
  args: { ...sheetArgs, selectedClasses: ["class-2", ...savedElsewhere] },
};

/** Two saved classes in one slot (an existing conflict): either can go. */
export const SheetExistingConflict: Story = {
  ...sheet,
  args: {
    ...sheetArgs,
    selectedClasses: ["class-1", "class-2", ...savedElsewhere],
  },
};

/** A slot with nothing on offer. */
export const SheetEmptySlot: Story = {
  ...sheet,
  args: { ...sheetArgs, classes: [] },
};

/** A parent's draft pick shows its heart (staff, committed view). */
export const SheetDraftHeart: Story = {
  ...sheet,
  args: { ...sheetArgs, draftPickedClassIds: ["class-3"] },
};

/** Confirm pressed, the write has not finished: the button is busy. */
export const SheetSaving: SheetStory = {
  ...sheet,
  args: { ...sheetArgs, hang: true },
  play: async () => {
    await tapCard("אומנות");
    await tapConfirm();
    showMarked();
    await waitFor(() => {
      if (!document.querySelector(".ant-btn-loading")) throw new Error("idle");
    });
  },
};

/** The write failed: a note above the buttons, the choice kept for a retry. */
export const SheetSaveError: SheetStory = {
  ...sheet,
  args: { ...sheetArgs, failSelectIds: ["class-3"] },
  play: async () => {
    await tapCard("אומנות");
    await tapConfirm();
    await within(document.body).findByText(he.schedule.drawer.saveFailed);
    showMarked();
  },
};

/** A replace failed on the new class: the old one was put back, and says so. */
export const SheetReplaceRestored: SheetStory = {
  ...sheet,
  args: {
    ...sheetArgs,
    selectedClasses: ["class-1", ...savedElsewhere],
    failSelectIds: ["class-3"],
  },
  play: async () => {
    await tapCard("אומנות");
    await tapConfirm();
    await within(document.body).findByText(
      he.schedule.drawer.replaceFailedRestored
    );
    showMarked();
  },
};

/** View only: no buttons and no footer. */
export const SheetViewOnly: Story = {
  ...sheet,
  args: { ...sheetArgs, canSelectClasses: false },
};

export const WithSelectedClasses: Story = {
  render: args => <DrawerWrapper {...args} />,
  args: {
    timeSlot: mockTimeSlot,
    dayOfWeek: 0,
    classes: mockClasses,
    selectedClasses: ["class-1"],
    timeSlots: mockTimeSlots,
  },
};

export const EmptyClassList: Story = {
  render: args => <DrawerWrapper {...args} />,
  args: {
    timeSlot: mockTimeSlot,
    dayOfWeek: 0,
    classes: [],
    timeSlots: mockTimeSlots,
  },
};

export const SingleClass: Story = {
  render: args => <DrawerWrapper {...args} />,
  args: {
    timeSlot: mockTimeSlot,
    dayOfWeek: 0,
    classes: [mockClasses[0]],
    timeSlots: mockTimeSlots,
  },
};

export const WithMandatoryClasses: Story = {
  render: args => <DrawerWrapper {...args} />,
  args: {
    timeSlot: mockTimeSlot,
    dayOfWeek: 0,
    classes: mockClasses,
    selectedClasses: ["class-1"], // Mandatory math class is pre-selected
    timeSlots: mockTimeSlots,
  },
};

export const WithDraftPick: Story = {
  render: args => <DrawerWrapper {...args} />,
  args: {
    timeSlot: mockTimeSlot,
    dayOfWeek: 0,
    classes: mockClasses,
    // class-3 ("אומנות") is last in `mockClasses` but has a parent draft
    // pick, so it should render first among the available classes, with a
    // heart marker pinned to its top-right corner.
    draftPickedClassIds: ["class-3"],
    canSelectClasses: true,
    timeSlots: mockTimeSlots,
  },
};
