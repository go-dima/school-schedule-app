import type { Meta, StoryObj } from "@storybook/react";
import { MoreOutlined, TeamOutlined } from "@ant-design/icons";
import { AppTable, Button, Dropdown, PageCard, Space, Tag } from "@/primitives";
import type { AppTableColumns } from "@/primitives";
import { formatTimeRange } from "../utils/timeSlots";

interface Row {
  id: string;
  title: string;
  teacher: string;
  grade: string;
}

const rows: Row[] = [
  { id: "1", title: "מתמטיקה", teacher: "דנה לוי", grade: "א-ב" },
  { id: "2", title: "אנגלית", teacher: "יוסי כהן", grade: "ג" },
  { id: "3", title: "מדעים", teacher: "רונית שמש", grade: "ד-ו" },
  { id: "4", title: "אמנות", teacher: "מיכל אבן", grade: "א-ו" },
];

const columns = [
  { title: "שיעור", dataIndex: "title", key: "title" },
  { title: "מורה", dataIndex: "teacher", key: "teacher" },
  {
    title: "שכבה",
    dataIndex: "grade",
    key: "grade",
    render: (grade: string) => <Tag color="blue">{grade}</Tag>,
  },
];

const meta: Meta<typeof AppTable<Row>> = {
  title: "Primitives/AppTable",
  component: AppTable<Row>,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// The plain table (the users and students pages): small, the app's pager.
export const Plain: Story = {
  render: () => (
    <AppTable<Row>
      columns={columns}
      dataSource={rows}
      rowKey="id"
      pagination={{ pageSize: 20, noun: "שיעורים" }}
    />
  ),
};

// The card variant in a PageCard (the classes and pending approvals pages),
// filtered: the pager adds the unfiltered total. Rows open on a click or on
// Enter/Space.
export const CardWithClickableRows: Story = {
  render: () => (
    <PageCard>
      <AppTable<Row>
        variant="card"
        columns={columns}
        dataSource={rows}
        rowKey="id"
        pagination={{ pageSize: 20, noun: "שיעורים", unfilteredTotal: 12 }}
        onRowClick={() => {}}
      />
    </PageCard>
  ),
};

// Mobile mode (ADR 0007, #382): the same table shows its rows as cards. The
// first column is the title, the "actions" column the corner, the others a
// label and a value. The grid has 1 / 2 / 3 columns by the table's own width:
// compact (375px) is 1, medium (700px) 2, expanded (1000px) 3.
const mobileColumns = [
  ...columns,
  {
    title: "פעולות",
    key: "actions",
    render: () => (
      <Dropdown menu={{ items: [{ key: "edit", label: "עריכה" }] }}>
        <Button type="text" size="small" icon={<MoreOutlined />} title="עוד" />
      </Dropdown>
    ),
  },
];

const manyRows: Row[] = Array.from({ length: 12 }, (_, i) => ({
  ...rows[i % rows.length],
  id: String(i + 1),
  title: `${rows[i % rows.length].title} ${i + 1}`,
}));

const mobile = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
} satisfies Story;

export const MobileCards: Story = {
  ...mobile,
  render: () => (
    <AppTable<Row>
      columns={mobileColumns}
      dataSource={rows}
      rowKey="id"
      pagination={{ pageSize: 20, noun: "שיעורים" }}
    />
  ),
};

// Rows open on a click or on Enter/Space; the corner menu is its own.
export const MobileClickableCards: Story = {
  ...mobile,
  render: () => (
    <AppTable<Row>
      columns={mobileColumns}
      dataSource={rows}
      rowKey="id"
      pagination={{ pageSize: 20, noun: "שיעורים" }}
      onRowClick={() => {}}
    />
  ),
};

export const MobileEmpty: Story = {
  ...mobile,
  render: () => (
    <AppTable<Row>
      columns={mobileColumns}
      dataSource={[]}
      rowKey="id"
      pagination={{ pageSize: 20, noun: "שיעורים" }}
    />
  ),
};

// A string locale.emptyText (the users page) is centred like the default.
export const MobileEmptyText: Story = {
  ...mobile,
  render: () => (
    <AppTable<Row>
      columns={mobileColumns}
      dataSource={[]}
      rowKey="id"
      pagination={{ pageSize: 20, noun: "שיעורים" }}
      locale={{ emptyText: "אין שיעורים להצגה" }}
    />
  ),
};

export const MobileLoading: Story = {
  ...mobile,
  render: () => (
    <AppTable<Row>
      loading
      columns={mobileColumns}
      dataSource={rows}
      rowKey="id"
      pagination={{ pageSize: 20, noun: "שיעורים" }}
    />
  ),
};

// The pager on a phone: no quick jumper, fewer page buttons.
export const MobilePaged: Story = {
  ...mobile,
  render: () => (
    <AppTable<Row>
      columns={mobileColumns}
      dataSource={manyRows}
      rowKey="id"
      pagination={{ pageSize: 4, noun: "שיעורים" }}
    />
  ),
};

// Untagged, so they are shot at 1280 too: the container is 700 / 1000px
// there (at 375 a container is capped at the viewport).
export const MobileMedium: Story = {
  parameters: { mode: "mobile", container: "medium" },
  render: MobileCards.render,
};

export const MobileExpanded: Story = {
  parameters: { mode: "mobile", container: "expanded" },
  render: MobileCards.render,
};

// The `card` hints (ADR 0007): teacher after the name, grade and count in the
// meta line, the time a bare line, the type tags on the far side. The desktop
// table ignores them.
interface Slotted extends Row {
  count: number;
  time: string;
  types: string[];
}

const slotted: Slotted[] = rows.map((row, i) => ({
  ...row,
  count: i,
  time: `ראשון ${formatTimeRange("08:00:00", "08:45:00")}`,
  types: i % 2 ? ["חובה"] : ["בחירה", "שיעור כפול", "קבוצה 1"],
}));

const slotColumns: AppTableColumns<Slotted> = [
  { title: "שיעור", dataIndex: "title", key: "title", card: "title" },
  { title: "מורה", dataIndex: "teacher", key: "teacher", card: "subtitle" },
  {
    title: "שכבה",
    dataIndex: "grade",
    key: "grade",
    card: "meta",
    render: (grade: string) => <Tag color="geekblue">{grade}</Tag>,
  },
  {
    title: "נרשמים",
    dataIndex: "count",
    key: "count",
    card: "aside",
    // The table has it before the type; the card has it last.
    cardOrder: 1,
    render: (count: number) => (
      <span>
        <TeamOutlined /> {count}
      </span>
    ),
  },
  { title: "זמן", dataIndex: "time", key: "time", card: "line" },
  {
    title: "סוג",
    dataIndex: "types",
    key: "types",
    card: "aside",
    render: (types: string[]) => (
      <Space direction="vertical" size="small">
        {types.map(type => (
          <Tag key={type}>{type}</Tag>
        ))}
      </Space>
    ),
  },
  { title: "חדר", dataIndex: "grade", key: "room" },
  mobileColumns[mobileColumns.length - 1],
];

export const MobileSlots: Story = {
  ...mobile,
  render: () => (
    <AppTable<Slotted>
      columns={slotColumns}
      dataSource={slotted}
      rowKey="id"
      pagination={{ pageSize: 20, noun: "שיעורים" }}
    />
  ),
};
