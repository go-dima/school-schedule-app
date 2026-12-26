import { useEffect, useState } from "react";
import { Form } from "@/primitives";
import {
  EMPTY_CHILD_LINK_DRAFT,
  childLinkValue,
  type ChildLinkDraft,
} from "../../components/childAccountLink";
import type {
  ApprovalFormController,
  ApprovalFormValues,
} from "../../pages/pendingApprovals/usePendingApprovalsController";
import type { Child, PendingApproval, UserRole } from "@/types";
import { makeChild } from "./childFixtures";

const unlinkedStudents: Child[] = [
  makeChild("s1", "נועה", "לוי", 2),
  makeChild("s2", "איתי", "כהן", 4),
  makeChild("s3", "מאיה", "אברהם", 4),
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

export interface StoryApprovalArgs {
  role: UserRole;
  canChooseScope: boolean;
}

// A local stand-in for usePendingApprovalsController's form state: the real
// form instance and child-link draft, with no Supabase calls. The modal and
// sheet stories render the real PendingApprovalModal / PendingApprovalSheet
// with it.
export function useStoryApprovalController({
  role,
  canChooseScope,
}: StoryApprovalArgs): ApprovalFormController {
  const [form] = Form.useForm<ApprovalFormValues>();
  const chosenRole = Form.useWatch<UserRole | undefined>("role", form);
  const [childLink, setChildLink] = useState<ChildLinkDraft>(
    EMPTY_CHILD_LINK_DRAFT
  );
  const [open, setOpen] = useState(true);

  useEffect(() => {
    form.setFieldsValue({ role, scope: "prod" });
  }, [form, role]);

  return {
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
}
