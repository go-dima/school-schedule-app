import type { Meta, StoryObj } from "@storybook/react";
import { AppAlert, Typography } from "@/primitives";

const meta: Meta<typeof AppAlert> = {
  title: "Primitives/AppAlert",
  component: AppAlert,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Stacked alerts: each one ends with the theme's 16px gap, so the text
// below needs no margin of its own.
export const Stacked: Story = {
  render: () => (
    <div>
      <AppAlert message="לא נבחר איש צוות" type="info" showIcon />
      <AppAlert
        message="שגיאה בטעינת הנתונים"
        description="נסו לרענן את הדף."
        type="error"
        showIcon
        closable
      />
      <Typography.Text>התוכן שמתחת להתראות</Typography.Text>
    </div>
  ),
};
