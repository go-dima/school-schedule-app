import type { Meta, StoryObj } from "@storybook/react";
import { PendingApprovalSheet } from "../pages/pendingApprovals/PendingApprovalSheet";
import {
  useStoryApprovalController,
  type StoryApprovalArgs,
} from "./fixtures/pendingApprovalFixtures";

// The mobile approve-with-role sheet (MobilePendingApprovalsPage). The
// desktop dialog is PendingApprovalModal; both render PendingApprovalForm.
function SheetHarness(args: StoryApprovalArgs) {
  return <PendingApprovalSheet controller={useStoryApprovalController(args)} />;
}

const meta: Meta<typeof SheetHarness> = {
  title: "Pages/PendingApprovalsPage/Sheet",
  tags: ["visual-mobile"],
  component: SheetHarness,
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "mobile2" },
  },
};

export default meta;
type Story = StoryObj<typeof SheetHarness>;

export const Parent: Story = {
  args: { role: "parent", canChooseScope: false },
};

export const ChildWithLinkAndScope: Story = {
  args: { role: "child", canChooseScope: true },
};
