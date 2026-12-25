import type { Meta, StoryObj } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import { Button, Space } from "antd";
import { PrinterOutlined, ReloadOutlined } from "@ant-design/icons";
import { ChildTabs } from "../components/ChildTabs";
import type { Child } from "@/types";
import { makeChild } from "./fixtures/childFixtures";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const CHILDREN: Child[] = [
  makeChild("child-1", "נועה", "לוי", 1, { groupNumber: 2 }),
  makeChild("child-2", "איתי", "לוי", 3),
  makeChild("child-3", "מאיה", "לוי", 5),
];

// Presentational strip only: in the app, SchedulePage owns the selected
// child and AddChildButton owns the add-child modal behind the add tab.
const meta: Meta<typeof ChildTabs> = {
  title: "Components/ChildTabs",
  component: ChildTabs,
  parameters: {
    layout: "padded",
  },
  args: {
    onSelect: action("onSelect"),
    onAddClick: action("onAddClick"),
  },
};

export default meta;
type Story = StoryObj<typeof ChildTabs>;

export const ThreeChildren: Story = {
  args: {
    childList: CHILDREN,
    selectedChildId: CHILDREN[1].id,
  },
};

export const OneChild: Story = {
  args: {
    childList: [CHILDREN[0]],
    selectedChildId: CHILDREN[0].id,
  },
};

export const NoneSelected: Story = {
  args: {
    childList: CHILDREN,
    selectedChildId: undefined,
  },
};

export const NoChildren: Story = {
  args: {
    childList: [],
    selectedChildId: undefined,
  },
};

export const Disabled: Story = {
  args: {
    childList: CHILDREN,
    selectedChildId: CHILDREN[0].id,
    disabled: true,
  },
};

// As on the schedule page: refresh + print at the end of the tab bar.
export const WithPageActions: Story = {
  args: {
    childList: CHILDREN,
    selectedChildId: CHILDREN[0].id,
    extra: (
      <Space>
        <Button icon={<ReloadOutlined />}>{t("common.actions.refresh")}</Button>
        <Button icon={<PrinterOutlined />}>
          {t("schedule.page.exportButtonFor", { name: "נועה לוי" })}
        </Button>
      </Space>
    ),
  },
};
