import type { Meta, StoryObj } from "@storybook/react";
import { PendingApprovalsTitle } from "../pages/pendingApprovals/PendingApprovalsTitle";

// The title with its count badge: h2 on desktop, h4 on mobile. The badge
// must sit on the text's vertical middle.
const meta: Meta<typeof PendingApprovalsTitle> = {
  title: "Components/PendingApprovalsTitle",
  component: PendingApprovalsTitle,
  decorators: [
    Story => (
      <div style={{ padding: 16, background: "#ffffff", width: 360 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  tags: ["visual-desktop"],
  args: { count: 4, level: 2 },
};

export const Mobile: Story = {
  tags: ["visual-mobile"],
  args: { count: 4, level: 4 },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
