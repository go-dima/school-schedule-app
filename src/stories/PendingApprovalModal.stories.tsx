import type { Meta, StoryObj } from "@storybook/react";
import { PendingApprovalModal } from "../pages/pendingApprovals/PendingApprovalModal";
import {
  useStoryApprovalController,
  type StoryApprovalArgs,
} from "./fixtures/pendingApprovalFixtures";

// The desktop approve-with-role dialog (PendingApprovalsPage). The mobile
// sheet is PendingApprovalSheet; both render PendingApprovalForm.
function ModalHarness(args: StoryApprovalArgs) {
  return <PendingApprovalModal controller={useStoryApprovalController(args)} />;
}

const meta: Meta<typeof ModalHarness> = {
  title: "Pages/PendingApprovalsPage/Modal",
  tags: ["visual-desktop"],
  component: ModalHarness,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof ModalHarness>;

export const Parent: Story = {
  args: { role: "parent", canChooseScope: false },
};

export const ChildWithLinkAndScope: Story = {
  args: { role: "child", canChooseScope: true },
};
