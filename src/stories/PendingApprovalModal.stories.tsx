import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState } from "react";
import { Form } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { AppModal, Space } from "@/primitives";
import { PendingApprovalForm } from "../pages/pendingApprovals/PendingApprovalForm";
import {
  EMPTY_CHILD_LINK_DRAFT,
  childLinkValue,
  type ChildLinkDraft,
} from "../components/childAccountLink";
import type {
  ApprovalFormController,
  ApprovalFormValues,
} from "../pages/pendingApprovals/usePendingApprovalsController";
import type { PendingApproval, UserRole } from "@/types";
import { makeChild } from "./fixtures/childFixtures";

// The desktop approve-with-role dialog (PendingApprovalsPage). The mobile
// sheet is PendingApprovalSheet; both render PendingApprovalForm.
const unlinkedStudents = [
  makeChild("s1", "נועה", "לוי", 2),
  makeChild("s2", "איתי", "כהן", 4),
];

const approval = (role: UserRole): PendingApproval => ({
  id: "approval-1",
  userId: "user-1",
  role,
  approved: false,
  createdAt: "2026-10-01T08:15:00Z",
  updatedAt: "2026-10-01T08:15:00Z",
  user: {
    id: "user-1",
    email: "noa.levi@example.com",
    firstName: "נועה",
    lastName: "לוי",
    createdAt: "2026-10-01T08:15:00Z",
    updatedAt: "2026-10-01T08:15:00Z",
  },
});

// A local stand-in for usePendingApprovalsController's form state, with no
// Supabase calls.
function ModalHarness({
  role,
  canChooseScope,
}: {
  role: UserRole;
  canChooseScope: boolean;
}) {
  const [form] = Form.useForm<ApprovalFormValues>();
  const chosenRole = Form.useWatch<UserRole | undefined>("role", form);
  const [childLink, setChildLink] = useState<ChildLinkDraft>(
    EMPTY_CHILD_LINK_DRAFT
  );
  const [open, setOpen] = useState(true);

  useEffect(() => {
    form.setFieldsValue({ role, scope: "prod" });
  }, [form, role]);

  const controller: ApprovalFormController = {
    selectedApproval: approval(role),
    open,
    form,
    needsChildLink: chosenRole === "child",
    childLink,
    setChildLink,
    childLinkComplete: childLinkValue(childLink) !== undefined,
    unlinkedStudents,
    unlinkedLoading: false,
    canChooseScope,
    submitting: false,
    close: () => setOpen(false),
    confirm: async () => setOpen(false),
  };

  return (
    <AppModal
      title={
        <Space>
          <UserOutlined />
          בחירת תפקיד למשתמש
        </Space>
      }
      open={open}
      onCancel={controller.close}
      width={500}>
      <PendingApprovalForm controller={controller} />
    </AppModal>
  );
}

const meta: Meta<typeof ModalHarness> = {
  title: "Components/PendingApprovalModal",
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
