import {
  assertNoSidewaysScroll,
  noSidewaysScroll,
} from "./fixtures/noSidewaysScroll";
import type { Meta, StoryObj } from "@storybook/react";
import { GetGradeName } from "../utils/grades";
import {
  chooseOption,
  closeFiltersSheet,
  openFiltersSheet,
} from "./fixtures/filtersSheet";
import StudentsPage from "../pages/students/StudentsPage";
import { AuthContext } from "../contexts/AuthContextObject";
import { AllChildrenProvider } from "../contexts/AllChildrenContext";
import { childrenApi } from "@/services/api";
import { userEvent, within } from "@storybook/testing-library";
import { MobileShell } from "./fixtures/mobileShell";
import { mockAdminAuth } from "./fixtures/mockAuth";
import { ROUTES } from "../routes/paths";
import { mockAllStudents } from "./fixtures/childFixtures";
import { StubbedApis } from "./fixtures/stubApis";
import { never } from "./fixtures/never";

// StudentsPage reads students from AllChildrenProvider, which fetches them
// with childrenApi.getAllChildren. StubbedApis swaps that call for fixtures
// while the story is mounted, so the story makes no Supabase request.
const meta: Meta<typeof StudentsPage> = {
  title: "Pages/StudentsPage",
  component: StudentsPage,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story, { parameters }) => (
      <AuthContext.Provider value={mockAdminAuth}>
        <StubbedApis
          patches={[
            [
              childrenApi,
              "getAllChildren",
              parameters.fetchStudents ?? (async () => mockAllStudents),
            ],
          ]}>
          <AllChildrenProvider>
            <Story />
          </AllChildrenProvider>
        </StubbedApis>
      </AuthContext.Provider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoStudents: Story = {
  parameters: { fetchStudents: async () => [] },
};

export const Loading: Story = {
  parameters: { fetchStudents: never },
};

// The phone bar (ADR 0007): the name search and "סינון" on the bar, the grade
// (and the scope, for an admin) in the sheet. The table is cards (#382).
export const MobileFilters: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
};

// The sheet, with the grade set: the button counts it, the table narrows.
export const MobileFiltersOpen: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
  play: async ({ canvasElement }) => {
    const sheet = await openFiltersSheet(canvasElement);
    await chooseOption(sheet.getByRole("combobox"), GetGradeName(3));
  },
};

// The same, closed again: the bar shows "סינון (1)" and the narrowed table.
export const MobileFiltersApplied: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
  play: async ({ canvasElement }) => {
    const sheet = await openFiltersSheet(canvasElement);
    await chooseOption(sheet.getByRole("combobox"), GetGradeName(3));
    await closeFiltersSheet(sheet);
  },
};

// The table as cards (#382): one column at 375 and 320, two at 768, three at
// 1024 (the page's own width). Untagged, so the runner shoots every width,
// 320 / 768 / 1024 with VISUAL_WIDTHS; the play fails on a sideways scroll.
export const MobileCards: Story = {
  parameters: { mode: "mobile" },
  play: async ({ canvasElement }) => {
    await noSidewaysScroll(canvasElement);
  },
};

// Layer 8 (#383): the whole page in the real mobile shell: the cards use the
// width (no card around them), the bar's controls are 44px. RTL, on screen
// right to left: the name search, "סינון", the refresh icon, and under them
// "הוסף תלמיד" across the width; a card is the name, the grade under it, and
// the group and track tags on the left.
const MobileStudentsPage = () => (
  <MobileShell
    auth={mockAdminAuth}
    path={ROUTES.STUDENTS}
    page={<StudentsPage />}
  />
);

export const MobilePage: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
  render: () => <MobileStudentsPage />,
  play: async ({ canvasElement }) => {
    await noSidewaysScroll(canvasElement);
  },
};

// No students: the empty state in the page, with its own Add button.
export const MobileEmpty: Story = {
  parameters: { mode: "mobile", fetchStudents: async () => [] },
  tags: ["visual-mobile"],
  render: () => <MobileStudentsPage />,
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText("אין תלמידים במערכת");
    assertNoSidewaysScroll();
  },
};

// "הוסף תלמיד" opens the student form as a sheet over the page.
export const MobileAddSheet: Story = {
  parameters: { mode: "mobile" },
  tags: ["visual-mobile"],
  render: () => <MobileStudentsPage />,
  play: async ({ canvasElement }) => {
    await noSidewaysScroll(canvasElement);
    await userEvent.click(
      await within(canvasElement).findByRole("button", { name: /הוסף תלמיד/ })
    );
    await within(document.body).findByRole("dialog");
    assertNoSidewaysScroll();
  },
};
