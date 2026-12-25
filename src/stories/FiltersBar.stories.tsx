import type { Meta, StoryObj } from "@storybook/react";
import { Button, Input } from "antd";
import { PlusOutlined, PrinterOutlined } from "@ant-design/icons";
import { FiltersBar, FilterField, FilterSelect } from "@/primitives";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const meta: Meta<typeof FiltersBar> = {
  title: "Primitives/FiltersBar",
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
    <FilterField label={t("classManagement.page.searchLabel")}>
      <Input
        placeholder={t("classManagement.page.searchPlaceholder")}
        style={{ width: 200 }}
      />
    </FilterField>
    {gradeFilter(
      t("classManagement.page.gradeFilterLabel"),
      t("classManagement.page.gradeFilterPlaceholder")
    )}
    <Button>{t("classManagement.page.clearFiltersButton")}</Button>
  </>
);

const boxedActions = (
  <Button type="primary" icon={<PlusOutlined />}>
    {t("classManagement.page.addNewClass")}
  </Button>
);

/**
 * Admin table pages; the copy is Class Management's.
 * Expected, right to left (same order as on main):
 *   [חיפוש: label][search] · [כיתה: label][grade] · נקה מסננים
 *   ‖ רענן · הוסף שיעור חדש (leftmost).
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
        {gradeFilter(
          t("schedule.page.labels.filterByGrade"),
          t("students.filter.allGrades")
        )}
        <Input
          placeholder={t("schedule.page.labels.searchClass")}
          style={{ width: 200 }}
        />
      </>
    ),
    actions: (
      <Button icon={<PrinterOutlined />}>{t("common.actions.print")}</Button>
    ),
    canRefresh: true,
  },
};
