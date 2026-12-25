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
  tags: ["visual-desktop"],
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
