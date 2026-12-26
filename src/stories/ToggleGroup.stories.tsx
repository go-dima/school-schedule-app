import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Space, Typography } from "antd";
import { ToggleGroup } from "@/primitives";
import { REQUESTABLE_ROLES, type RequestableRole } from "../constants/roles";
import { ROLE_TAG_COLORS } from "../constants/roleColors";
import i18n from "../utils/i18n";

const { Text } = Typography;

// Same option list the signup page builds: REQUESTABLE_ROLES order, i18n
// labels, ROLE_TAG_COLORS. In RTL, staff should render rightmost.

const roleOptions = REQUESTABLE_ROLES.map(role => ({
  value: role,
  label: i18n.t(`roles.${role}`),
  color: ROLE_TAG_COLORS[role],
}));

function RoleRadio({ initial }: { initial?: RequestableRole }) {
  const [value, setValue] = useState<RequestableRole | undefined>(initial);
  return (
    <Space direction="vertical">
      <ToggleGroup<RequestableRole>
        options={roleOptions}
        value={value}
        onChange={setValue}
        aria-label="תפקיד"
      />
      <Text type="secondary">נבחר: {value ?? "—"}</Text>
    </Space>
  );
}

const meta: Meta = {
  title: "Components/ToggleGroup",
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj;

export const NothingSelected: Story = {
  render: () => <RoleRadio />,
};

export const StaffSelected: Story = {
  render: () => <RoleRadio initial="staff" />,
};

export const ParentSelected: Story = {
  render: () => <RoleRadio initial="parent" />,
};

export const ChildSelected: Story = {
  render: () => <RoleRadio initial="child" />,
};

export const Disabled: Story = {
  render: () => (
    <ToggleGroup<RequestableRole>
      options={roleOptions}
      value="parent"
      onChange={() => {}}
      disabled
    />
  ),
};

function ComparisonDemo() {
  const [radio, setRadio] = useState<RequestableRole | undefined>("child");
  const [filter, setFilter] = useState<RequestableRole[]>([
    ...REQUESTABLE_ROLES,
  ]);
  return (
    <Space direction="vertical" size="large">
      <Space direction="vertical">
        <Text strong>ToggleGroup (בחירה אחת)</Text>
        <ToggleGroup<RequestableRole>
          options={roleOptions}
          value={radio}
          onChange={setRadio}
        />
      </Space>
      <Space direction="vertical">
        <Text strong>ToggleGroup multiple (כל האפשרויות פעילות)</Text>
        <ToggleGroup<RequestableRole>
          multiple
          options={roleOptions}
          value={filter}
          onChange={setFilter}
        />
      </Space>
    </Space>
  );
}

// Both controls side by side: active colors must match option for option.
export const SingleVsMulti: Story = {
  render: () => <ComparisonDemo />,
};

function MultiDemo({ isolate }: { isolate: boolean }) {
  const [value, setValue] = useState<RequestableRole[]>([...REQUESTABLE_ROLES]);
  return (
    <Space direction="vertical">
      <ToggleGroup<RequestableRole>
        multiple
        options={roleOptions}
        value={value}
        onChange={setValue}
        doubleClickToIsolate={isolate}
        aria-label="תפקידים"
      />
      <Text type="secondary">פעילים: {value.join(", ") || "—"}</Text>
    </Space>
  );
}

// Click toggles one option; double-click keeps only that option.
export const Multiple: Story = {
  render: () => <MultiDemo isolate />,
};

export const MultipleNoIsolate: Story = {
  render: () => <MultiDemo isolate={false} />,
};

// `tinted` is the group's own look, not a host's: an option keeps its role
// colour while it is off, and the one that is on has the full wash, bold, with
// a thin ring. Here on a plain page, outside any sheet.
export const Tinted: Story = {
  render: () => (
    <ToggleGroup<RequestableRole>
      multiple
      tinted
      options={roleOptions}
      value={[REQUESTABLE_ROLES[0]]}
      onChange={() => {}}
      aria-label="תפקידים"
    />
  ),
};
