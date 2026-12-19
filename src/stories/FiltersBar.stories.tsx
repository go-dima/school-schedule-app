import type { Meta, StoryObj } from "@storybook/react";
import { Button, Input } from "antd";
import { PlusOutlined, PrinterOutlined } from "@ant-design/icons";
import { FiltersBar } from "../components/FiltersBar";
import { FilterField } from "../components/FilterField";
import { FilterSelect } from "../components/FilterSelect";

const meta: Meta<typeof FiltersBar> = {
  title: "Components/FiltersBar",
  component: FiltersBar,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

// Label pairs as the pages build them: FilterField and FilterSelect list the
// label first, so in RTL it renders to the RIGHT of its control.
const gradeFilter = (label: string, placeholder: string) => (
  <FilterSelect<number>
    label={label}
    placeholder={placeholder}
    value={null}
    onChange={() => {}}
    options={[]}
  />
);

// Listed right to left, like the on-screen order: the first child is
// rightmost.
const boxedFilters = (
  <>
    <FilterField label="חיפוש">
      <Input placeholder="חפש שיעור לפי שם" style={{ width: 200 }} />
    </FilterField>
    {gradeFilter("כיתה", "בחר כיתה")}
    <Button>נקה מסננים</Button>
  </>
);

const boxedActions = (
  <Button type="primary" icon={<PlusOutlined />}>
    הוסף
  </Button>
);

/**
 * Admin table pages (Students, Class Management, User Management).
 * Expected, right to left (same order as on main):
 *   [חיפוש: label][search] · [כיתה: label][grade] · נקה מסננים
 *   ‖ רענן · הוסף (leftmost).
 */
export const Boxed: Story = {
  args: {
    children: boxedFilters,
    actions: boxedActions,
    canRefresh: true,
  },
};

/**
 * Same as Boxed, locked while a refetch is in flight: every control is
 * disabled, the bar is dimmed and refresh shows its spinner. Order as Boxed.
 */
export const BoxedDisabled: Story = {
  args: {
    children: boxedFilters,
    actions: boxedActions,
    canRefresh: true,
    disabled: true,
    refreshing: true,
  },
};

/**
 * Schedule page, under the tab bar. Expected, right to left (same order as
 * on main; the grade filter is the first child, so it is rightmost):
 *   [סנן לפי כיתה: label][grade] · search ‖ רענן · print (leftmost).
 */
export const Flat: Story = {
  args: {
    variant: "flat",
    children: (
      <>
        {gradeFilter("סנן לפי כיתה", "כל הכיתות")}
        <Input placeholder="חיפוש שיעור" style={{ width: 200 }} />
      </>
    ),
    actions: <Button icon={<PrinterOutlined />}>הדפסה</Button>,
    canRefresh: true,
  },
};
