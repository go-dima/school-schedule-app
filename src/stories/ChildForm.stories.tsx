import type { Meta, StoryObj } from "@storybook/react";
import { ChildForm } from "../components/ChildForm";
import { AppModal } from "@/primitives";
import { AuthContext } from "../contexts/AuthContextObject";
import { mockParentAuth } from "./fixtures/mockAuth";
import { makeChild } from "./fixtures/childFixtures";

// The add / edit child form in its dialog (AddChildButton, ChildManagement,
// the students page). Submitting is not wired: no Supabase in Storybook.
const meta: Meta<typeof ChildForm> = {
  title: "Components/ChildForm",
  component: ChildForm,
  parameters: { layout: "fullscreen" },
  decorators: [
    Story => (
      <AuthContext.Provider value={mockParentAuth}>
        <Story />
      </AuthContext.Provider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// A parent adds a child: no scope field.
export const AddInModal: Story = {
  tags: ["visual-desktop"],
  render: () => (
    <AppModal open title="הוספת ילד">
      <ChildForm
        onSubmit={async () => {}}
        onCancel={() => {}}
        showScope={false}
      />
    </AppModal>
  ),
};

// Staff edit a student: the scope field is the last one.
export const EditWithScopeInModal: Story = {
  tags: ["visual-desktop"],
  render: () => (
    <AppModal open title="עריכת תלמיד">
      <ChildForm
        child={makeChild("c1", "נועה", "לוי", 3)}
        onSubmit={async () => {}}
        onCancel={() => {}}
      />
    </AppModal>
  ),
};

// The same forms on a phone (ADR 0007): a bottom sheet, buttons pinned. Each
// story tags itself (the indexer reads literal tags only, and a negated
// `!visual-desktop` is not applied).
const sheetParameters = { layout: "fullscreen", mode: "mobile" };

export const AddInSheet: Story = {
  tags: ["visual-mobile"],
  parameters: sheetParameters,
  render: AddInModal.render,
};

// A long name wraps instead of clipping.
export const EditWithScopeInSheet: Story = {
  tags: ["visual-mobile"],
  parameters: sheetParameters,
  render: () => (
    <AppModal open title="עריכת תלמיד">
      <ChildForm
        child={makeChild(
          "c1",
          "נועה-שרה-רחל-אביגיל",
          "לוי-כהן-אברהם-בן-דוד-מהעיר-העתיקה",
          3
        )}
        onSubmit={async () => {}}
        onCancel={() => {}}
      />
    </AppModal>
  ),
};
