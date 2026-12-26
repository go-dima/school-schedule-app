import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { FilterSelect, FiltersBar } from "@/primitives";
import { GRADES } from "@/types";
import { GetGradeName } from "../utils/grades";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const gradeOptions = GRADES.map(grade => ({
  value: grade,
  label: GetGradeName(grade),
}));

// Holds the value in state so picking and the Select's own clear icon
// work in the story.
const Controlled = ({
  initial,
  disabled,
  placeholder = t("students.filter.allGrades"),
}: {
  initial: number | null;
  disabled?: boolean;
  placeholder?: string;
}) => {
  const [grade, setGrade] = useState<number | null>(initial);
  return (
    <FilterSelect<number>
      label={t("schedule.page.labels.filterByGrade")}
      placeholder={placeholder}
      value={grade}
      onChange={setGrade}
      options={gradeOptions}
      disabled={disabled}
    />
  );
};

const meta: Meta<typeof Controlled> = {
  title: "Primitives/FilterSelect",
  component: Controlled,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * No value: placeholder. Expected, right to left:
 *   [סנן לפי כיתה:] [כל הכיתות ▾].
 */
export const Empty: Story = {
  args: { initial: null },
};

/**
 * A grade is set; hovering the Select shows its clear icon. Expected, right
 * to left: [סנן לפי כיתה:] [ד׳ ▾].
 */
export const Selected: Story = {
  args: { initial: 4 },
};

/** As Selected, but disabled. */
export const Disabled: Story = {
  args: { initial: 4, disabled: true },
};

/**
 * The Schedule page's grade filter as the first child of the flat bar, so
 * it's the rightmost filter, as on main. Inside the pair the label is
 * rightmost. Expected, right to
 * left: [סנן לפי כיתה:] [ד׳ ▾] ‖ רענן (leftmost).
 */
export const InFlatFiltersBar: Story = {
  args: { initial: 4 },
  render: args => (
    <FiltersBar variant="flat" canRefresh>
      <Controlled {...args} />
    </FiltersBar>
  ),
};
