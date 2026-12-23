import type { Meta, StoryObj } from "@storybook/react";
import { OverrideSelectionCard } from "../components/OverrideSelectionCard";
import { mockOverrides } from "./fixtures/scheduleFixtures";

// The override card at the top of ClassSelectionDrawer (staff view).
const meta: Meta<typeof OverrideSelectionCard> = {
  title: "Components/OverrideSelectionCard",
  component: OverrideSelectionCard,
  parameters: {
    layout: "padded",
  },
  tags: ["autodocs"],
  decorators: [
    Story => (
      <div style={{ maxWidth: 400 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    override: mockOverrides[0],
    onEdit: () => {},
    onDelete: () => {},
  },
};

export const WithoutRoom: Story = {
  args: {
    override: { ...mockOverrides[0], room: "" },
    onEdit: () => {},
    onDelete: () => {},
  },
};

export const ReadOnly: Story = {
  args: {
    override: mockOverrides[0],
  },
};
