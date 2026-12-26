import type { Meta, StoryObj } from "@storybook/react";
import { Button, DataCard, Dropdown, Tag } from "@/primitives";

const rows = [
  { key: "teacher", label: "מורה", value: "דנה לוי" },
  { key: "room", label: "חדר", value: "12" },
  {
    key: "grade",
    label: "שכבה",
    value: <Tag color="blue">א-ב</Tag>,
  },
];

const meta: Meta<typeof DataCard> = {
  title: "Primitives/DataCard",
  tags: ["visual-mobile"],
  component: DataCard,
  parameters: { layout: "padded", viewport: { defaultViewport: "mobile2" } },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: "מתמטיקה", rows },
};

// The corner actions: a 44px button at the left in RTL.
export const WithActions: Story = {
  args: {
    title: "מתמטיקה",
    rows,
    actions: (
      <Dropdown menu={{ items: [{ key: "edit", label: "עריכה" }] }}>
        <Button aria-label="פעולות">⋮</Button>
      </Dropdown>
    ),
  },
};

// A long title ends in an ellipsis; a long value wraps under its label;
// neither makes the page scroll sideways.
export const LongText: Story = {
  args: {
    title: "מתמטיקה מתקדמת לתלמידים מצטיינים בכיתות הגבוהות של בית הספר",
    rows: [
      {
        key: "description",
        label: "תיאור",
        value:
          "שיעור העשרה שבו התלמידים פותרים בעיות מורכבות בקבוצות קטנות ומציגים את הפתרונות לכיתה כולה בסוף כל מפגש",
      },
      { key: "teacher", label: "מורה", value: "דנה לוי-אברמוביץ" },
      { key: "room", label: "חדר", value: "12" },
    ],
    actions: <Button aria-label="פעולות">⋮</Button>,
  },
};

export const Clickable: Story = {
  args: {
    title: "מתמטיקה",
    rows,
    tabIndex: 0,
    onClick: () => {},
    actions: <Button aria-label="פעולות">⋮</Button>,
  },
};
