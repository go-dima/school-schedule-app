import type { Meta, StoryObj } from "@storybook/react";
import { ChildForm } from "../components/ChildForm";
import { AuthContext } from "../contexts/AuthContextObject";
import { mockParentAuth } from "./fixtures/mockAuth";
import { makeChild } from "./fixtures/childFixtures";

// The add / edit child form (AddChildButton, ChildManagement and the students
// page show it in their dialogs). Submitting is not wired: no Supabase in
// Storybook.
const meta: Meta<typeof ChildForm> = {
  title: "Components/ChildForm",
  component: ChildForm,
  tags: ["visual-desktop"],
  parameters: { layout: "padded" },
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
export const AddChild: Story = {
  render: () => (
    <ChildForm
      onSubmit={async () => {}}
      onCancel={() => {}}
      showScope={false}
    />
  ),
};

// Staff edit a student: the scope field is the last one.
export const EditWithScope: Story = {
  render: () => (
    <ChildForm
      child={makeChild("c1", "נועה", "לוי", 3)}
      onSubmit={async () => {}}
      onCancel={() => {}}
    />
  ),
};
