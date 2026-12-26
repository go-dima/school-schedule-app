import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { userEvent, within } from "@storybook/testing-library";
import { Button, Input, Select } from "antd";
import { PlusOutlined, PrinterOutlined } from "@ant-design/icons";
import {
  FiltersBar,
  FilterField,
  FilterPlace,
  FilterSelect,
  TextSearch,
  ToggleGroup,
} from "@/primitives";
import type { Child } from "@/types";
import { GetGradeName } from "../utils/grades";
import { studentName } from "../utils/personName";
import { mockStudents } from "./fixtures/studentFixtures";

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

// Mobile mode (ADR 0007): the search stays on the bar, the other filters are
// in a sheet behind "סינון (n)". The children are listed as on the pages:
// the search is marked for the page, the rest take the default (the sheet).
const SCOPES = ["prod", "test"] as const;
type DemoScope = (typeof SCOPES)[number];

const MobileDemo = ({ withAdd = true }: { withAdd?: boolean }) => {
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState<number | null>(2);
  const [scopes, setScopes] = useState<DemoScope[]>([...SCOPES]);
  const [student, setStudent] = useState<string | undefined>(
    mockStudents[0].id
  );
  return (
    <FiltersBar
      canRefresh
      onClearAll={() => {
        setSearch("");
        setGrade(null);
        setScopes([...SCOPES]);
        setStudent(undefined);
      }}
      actions={
        <>
          {withAdd && (
            <Button type="primary" icon={<PlusOutlined />}>
              הוסף
            </Button>
          )}
          <FilterPlace
            on="sheet"
            active={scopes.length !== SCOPES.length}
            label="סביבה">
            <ToggleGroup<DemoScope>
              multiple
              value={scopes}
              onChange={setScopes}
              options={SCOPES.map(scope => ({
                value: scope,
                label: scope === "prod" ? "מערכת" : "בדיקות",
              }))}
              doubleClickToIsolate={false}
            />
          </FilterPlace>
        </>
      }>
      <FilterPlace on="page">
        <FilterField label="חיפוש" compactHidesLabel>
          <TextSearch<string>
            mode="filter"
            items={mockStudents.map(studentName)}
            getText={name => name}
            value={search}
            onChange={setSearch}
            placeholder="חפש שיעור לפי שם"
          />
        </FilterField>
      </FilterPlace>
      <FilterPlace on="sheet" active={grade !== null}>
        {gradeFilterState("כיתה", "בחר כיתה", grade, setGrade)}
      </FilterPlace>
      <FilterPlace on="sheet" active={!!student} label="תלמיד">
        <TextSearch<Child>
          mode="pick"
          items={mockStudents}
          getText={studentName}
          getKey={c => c.id}
          renderOption={c => `${studentName(c)} - ${GetGradeName(c.grade)}`}
          value={student}
          onSelect={c => setStudent(c?.id)}
          placeholder="בחר תלמיד..."
        />
      </FilterPlace>
    </FiltersBar>
  );
};

const gradeFilterState = (
  label: string,
  placeholder: string,
  value: number | null,
  onChange: (value: number | null) => void
) => (
  <FilterSelect<number>
    label={label}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    options={[1, 2, 3].map(g => ({ value: g, label: GetGradeName(g) }))}
  />
);

/**
 * The phone bar, closed. Two rows. Right to left, the first: the search, then
 * "סינון (3)" (the grade, the student and the scope are in the sheet; the
 * count shows them), then the refresh icon. The second: Add, full width.
 */
export const MobileBoxed: Story = {
  parameters: { layout: "fullscreen", mode: "mobile" },
  tags: ["visual-mobile"],
  render: () => <MobileDemo />,
};

/** No Add action (the users page): one row, the search, "סינון", refresh. */
export const MobileRefreshOnly: Story = {
  parameters: { layout: "fullscreen", mode: "mobile" },
  tags: ["visual-mobile"],
  render: () => <MobileDemo withAdd={false} />,
};

/** 320px: the search gets about 135px, its placeholder ends in an ellipsis. */
export const MobileNarrow: Story = {
  parameters: {
    layout: "fullscreen",
    mode: "mobile",
    viewport: { defaultViewport: "mobile1" },
  },
  tags: ["visual-mobile"],
  render: () => <MobileDemo />,
};

/**
 * A field that is not a search keeps its label on the phone bar (the Schedule
 * page's staff and child pickers are such fields); only a search that asks
 * for it (compactHidesLabel) loses its label.
 */
export const MobileLabelKept: Story = {
  parameters: { layout: "fullscreen", mode: "mobile" },
  tags: ["visual-mobile"],
  render: () => (
    <FiltersBar canRefresh>
      <FilterPlace on="page">
        <FilterField label="עובד/ת">
          <Select
            aria-label="עובד/ת"
            placeholder="בחר עובד/ת"
            options={[{ value: 1, label: "דנה" }]}
          />
        </FilterField>
      </FilterPlace>
      <FilterSelect<number>
        label="כיתה"
        placeholder="בחר כיתה"
        value={null}
        onChange={() => {}}
        options={[]}
      />
    </FiltersBar>
  ),
};

/**
 * The sheet open: the filters top to bottom in the bar's order (grade, then
 * the student picker, which opens its own sheet over this one, then the
 * scope), and "סגור" and "נקה" in the footer.
 */
export const MobileSheetOpen: Story = {
  parameters: { layout: "fullscreen", mode: "mobile" },
  tags: ["visual-mobile"],
  render: () => <MobileDemo />,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: /סינון/ })
    );
  },
};
