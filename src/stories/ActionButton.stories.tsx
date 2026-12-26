import type { Meta, StoryObj } from "@storybook/react";
import { Space, Typography } from "antd";
import { ACTION_ORDER, ActionBar, ActionButton } from "@/primitives";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const { Text } = Typography;

const meta: Meta<typeof ActionButton> = {
  title: "Primitives/ActionButton",
  component: ActionButton,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Every action in ACTION_ORDER: first = rightmost (RTL).
export const AllActions: Story = {
  render: () => (
    <Space direction="vertical" size="large">
      <Space wrap>
        {ACTION_ORDER.map(action => (
          <ActionButton key={action} action={action} />
        ))}
      </Space>
      <Space wrap>
        {ACTION_ORDER.map(action => (
          <ActionButton key={action} action={action} iconOnly />
        ))}
      </Space>
    </Space>
  ),
};

// ClassForm's footer: a warning on its own line above; then save, delete,
// cancel on the left edge.
export const FormFooter: Story = {
  render: () => (
    <div style={{ width: 480, border: "1px dashed #d9d9d9", padding: 16 }}>
      <ActionBar
        footer
        actions={{
          cancel: {},
          delete: {},
          save: { children: t("form.class.updateButton") },
        }}>
        <Text type="danger">{t("pendingApprovals.childLink.incomplete")}</Text>
      </ActionBar>
    </div>
  ),
};

// Toolbars: callers pass actions in any key order; ActionBar orders them.
export const Toolbars: Story = {
  render: () => (
    <Space direction="vertical" size="large">
      <ActionBar
        actions={{
          delete: { iconOnly: true },
          edit: { iconOnly: true },
          print: { iconOnly: true },
        }}
      />
      <ActionBar actions={{ refresh: {}, print: {} }} />
      <ActionBar actions={{ reject: {}, approve: {} }} />
    </Space>
  ),
};
