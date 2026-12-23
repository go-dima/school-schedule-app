import type { Meta, StoryObj } from "@storybook/react";
import { ActionBar, PageHeader, Typography } from "@/primitives";

const meta: Meta<typeof PageHeader> = {
  title: "Primitives/PageHeader",
  component: PageHeader,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// The title (rightmost in RTL) and the actions at the other end. In a narrow
// content area they stack and the title centres.
export const WithActions: Story = {
  render: () => (
    <PageHeader
      title={<Typography.Title level={2}>בקשות ממתינות</Typography.Title>}
      actions={<ActionBar actions={{ refresh: { onClick: () => {} } }} />}
    />
  ),
};
