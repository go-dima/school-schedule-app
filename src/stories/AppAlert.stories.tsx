import type { Meta, StoryObj } from "@storybook/react";
import { AppAlert } from "@/primitives";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const meta: Meta<typeof AppAlert> = {
  title: "Primitives/AppAlert",
  component: AppAlert,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Stacked alerts, as on SchedulePage and PendingApprovalsPage: each one ends
// with the theme's 16px gap, so what follows needs no margin of its own.
export const Stacked: Story = {
  render: () => (
    <div>
      <AppAlert
        message={t("schedule.page.alerts.noStaffSelected.title")}
        description={t("schedule.page.alerts.noStaffSelected.description")}
        type="info"
        showIcon
      />
      <AppAlert
        message={t("pendingApprovals.page.loadErrorAlertMessage")}
        type="error"
        showIcon
        closable
      />
    </div>
  ),
};
