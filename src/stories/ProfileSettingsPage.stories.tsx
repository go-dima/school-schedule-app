import type { Meta, StoryObj } from "@storybook/react";
import ProfileSettingsPage from "../pages/ProfileSettingsPage";
import { AuthContext } from "../contexts/AuthContextObject";
import { mockAdminAuth, mockParentAuth } from "./fixtures/mockAuth";

// The profile settings page, personal info tab. Saving is not wired: no
// Supabase in Storybook.
const meta: Meta<typeof ProfileSettingsPage> = {
  title: "Pages/ProfileSettingsPage",
  component: ProfileSettingsPage,
  tags: ["visual-desktop"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof meta>;

// A parent: first and last name, and a children tab.
export const Parent: Story = {
  decorators: [
    Story => (
      <AuthContext.Provider value={mockParentAuth}>
        <Story />
      </AuthContext.Provider>
    ),
  ],
};

// Staff (here an admin) also have a display name, with its help text.
export const Staff: Story = {
  decorators: [
    Story => (
      <AuthContext.Provider value={mockAdminAuth}>
        <Story />
      </AuthContext.Provider>
    ),
  ],
};
