import type { Meta, StoryObj } from "@storybook/react";
import { AppTable, PageCard, Tag } from "@/primitives";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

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

// Columns as on the ClassManagementPage table.
const columns = [
  {
    title: t("classManagement.table.nameColumn"),
    dataIndex: "title",
    key: "title",
  },
  {
    title: t("classManagement.table.teacherColumn"),
    dataIndex: "teacher",
    key: "teacher",
  },
  {
    title: t("mandatoryClassManager.table.gradeColumn"),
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
      pagination={{ pageSize: 20, noun: t("common.table.noun.classes") }}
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
        pagination={{
          pageSize: 20,
          noun: t("common.table.noun.classes"),
          unfilteredTotal: 12,
        }}
        onRowClick={() => {}}
      />
    </PageCard>
  ),
};
