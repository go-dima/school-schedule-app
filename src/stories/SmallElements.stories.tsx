import type { Meta, StoryObj } from "@storybook/react";
import { Space } from "antd";
import { EmailText } from "@/primitives";
import { LessonTypeTag } from "@/elements/LessonTypeTag";

const meta: Meta = {
  title: "Elements/Small",
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj;

export const LessonTypeTags: Story = {
  render: () => (
    <Space>
      <LessonTypeTag isMandatory />
      <LessonTypeTag isMandatory={false} />
    </Space>
  ),
};

// In RTL text an email keeps its order (dir="ltr") and truncates at its end.
export const EmailTexts: Story = {
  render: () => (
    <Space direction="vertical">
      <span>
        משתמש: <EmailText email="noa.levi@example.com" />
      </span>
      <div style={{ width: 160 }}>
        <EmailText email="a.very.long.address.for.testing@example.com" />
      </div>
      <EmailText email="noa.levi@example.com" copyable />
    </Space>
  ),
};
