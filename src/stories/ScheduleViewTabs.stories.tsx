import type { Meta, StoryObj } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import { Button, Space } from "antd";
import { PrinterOutlined, ReloadOutlined } from "@ant-design/icons";
import { ScheduleViewTabs } from "../pages/schedule/ScheduleViewTabs";

// The schedule page's top tab bar for class managers, in the page's order.
// RTL: תלמידים renders rightmost, צוות leftmost. המערכת שלי only appears
// once the signed-in staff member has a display name.
const meta: Meta<typeof ScheduleViewTabs> = {
  title: "Components/ScheduleViewTabs",
  component: ScheduleViewTabs,
  parameters: {
    layout: "padded",
  },
  args: {
    tabs: ["student", "mine", "staff"],
    onChange: action("onChange"),
    extra: (
      <Space>
        <Button icon={<ReloadOutlined />}>רענן</Button>
        <Button icon={<PrinterOutlined />}>הדפס את המערכת שלי</Button>
      </Space>
    ),
  },
};

export default meta;
type Story = StoryObj<typeof ScheduleViewTabs>;

export const MySchedule: Story = {
  args: { tab: "mine" },
};

export const Students: Story = {
  args: { tab: "student", extra: undefined },
};

// A staff member without a display name: no המערכת שלי tab.
export const WithoutDisplayName: Story = {
  args: {
    tabs: ["student", "staff"],
    tab: "staff",
    extra: undefined,
  },
};
