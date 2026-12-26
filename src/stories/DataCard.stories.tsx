import type { Meta, StoryObj } from "@storybook/react";
import { TeamOutlined, UserOutlined } from "@ant-design/icons";
import { Button, DataCard, Dropdown, Space, Tag } from "@/primitives";
import { formatTimeRange } from "../utils/timeSlots";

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
  // The card is the mobile form of a table row (ADR 0007), so mobile mode: its
  // corner button is 44px tall from the mobile theme.
  parameters: {
    layout: "padded",
    viewport: { defaultViewport: "mobile2" },
    mode: "mobile",
  },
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

// A title that is an icon and a name (the users table): the name ends in an
// ellipsis, the icon stays.
export const LongTitleWithIcon: Story = {
  args: {
    title: (
      <Space>
        <UserOutlined />
        <span>אורית שמש-לוי אברמוביץ בן-דוד מהעיר ירושלים</span>
      </Space>
    ),
    rows,
    actions: <Button aria-label="פעולות">ניהול תפקידים</Button>,
  },
};

// The slots (what AppTable's `card` hints fill): the subtitle after the name,
// the meta line under it, a bare line, then the rows; the aside on the other
// side, one tag above the other.
const slots = {
  title: "אמנות",
  subtitle: "אלון כהן",
  meta: [
    <Tag key="grade" color="geekblue">
      א-ב
    </Tag>,
    <span key="count">
      <TeamOutlined /> 3
    </span>,
  ],
  aside: [
    <Tag key="type" color="green">
      חובה
    </Tag>,
    <Tag key="double" color="orange">
      שיעור כפול
    </Tag>,
    <Tag key="group">קבוצה 1</Tag>,
  ],
  rows: [
    { key: "time", value: `ראשון ${formatTimeRange("08:00:00", "08:45:00")}` },
    { key: "room", label: "חדר", value: "12" },
    { key: "description", label: "תיאור", value: "ציור וקרמיקה" },
  ],
  actions: <Button aria-label="פעולות">⋮</Button>,
};

export const Slots: Story = { args: slots };

// 320px, a long name and teacher, four tags: the title and subtitle end in an
// ellipsis, the aside keeps its width, nothing scrolls sideways.
export const SlotsLong: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: {
    ...slots,
    title: "מתמטיקה מתקדמת לתלמידים מצטיינים",
    subtitle: "דנה לוי-אברמוביץ",
    aside: [
      ...slots.aside,
      <Tag key="track" color="purple">
        מסלול 2
      </Tag>,
    ],
  },
};
