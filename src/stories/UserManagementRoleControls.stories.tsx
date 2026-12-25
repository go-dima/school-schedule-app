import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { RoleEditModal as Modal } from "../components/RoleEditModal";
import { ROLE_SET_ERROR_KEYS } from "../components/roleSetErrors";
import {
  EMPTY_CHILD_LINK_DRAFT,
  childLinkValue,
  type ChildLinkDraft,
} from "../components/childAccountLink";
import { validateRoleSet } from "@/services/roleRules";
import type { Child, UserRole } from "@/types";
import i18n from "../utils/i18n";
import { makeChild } from "./fixtures/childFixtures";

const t = i18n.t.bind(i18n);

// UserManagementPage's role-edit modal with local state in place of the
// page's (no Supabase). The page's filter bar is in
// Pages/UserManagementPage/Default.

// Students with no linked account (childrenApi.getUnlinkedChildren).
const unlinkedStudents: Child[] = [makeChild("s1", "נועה", "לוי", 2)];

function RoleEditModalDemo({
  initialRoles,
  saveAttempted = false,
}: {
  initialRoles: UserRole[];
  /** Show the modal as after a click on Save (with its validation error). */
  saveAttempted?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>(initialRoles);
  const [childLink, setChildLink] = useState<ChildLinkDraft>(
    EMPTY_CHILD_LINK_DRAFT
  );
  const roleSetErrorMessage = (roles: UserRole[]) => {
    const error = validateRoleSet(roles);
    return error ? t(ROLE_SET_ERROR_KEYS[error]) : null;
  };
  const [validationError, setValidationError] = useState<string | null>(
    saveAttempted ? roleSetErrorMessage(initialRoles) : null
  );
  // As on the page: a user getting child as their only role needs a student.
  const needsChildLink =
    selectedRoles.length === 1 && selectedRoles[0] === "child";

  return (
    <Modal
      open={open}
      email="someparent@email.com"
      selectedRoles={selectedRoles}
      onToggleRole={(role, checked) => {
        setValidationError(null);
        setSelectedRoles(prev =>
          checked ? [...prev, role] : prev.filter(r => r !== role)
        );
      }}
      needsChildLink={needsChildLink}
      childLinkComplete={childLinkValue(childLink) !== undefined}
      childLink={childLink}
      onChildLinkChange={setChildLink}
      students={unlinkedStudents}
      studentsLoading={false}
      saving={false}
      validationError={validationError}
      onSave={() => {
        const error = roleSetErrorMessage(selectedRoles);
        setValidationError(error);
        if (!error) setOpen(false);
      }}
      onCancel={() => setOpen(false)}
    />
  );
}

const meta: Meta = {
  title: "Pages/UserManagementPage/RoleControls",
  tags: ["visual-desktop"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj;

export const RoleEditModal: Story = {
  render: () => <RoleEditModalDemo initialRoles={["parent"]} />,
};

// Child plus any other role is rejected on Save.
export const ChildExclusivityError: Story = {
  render: () => (
    <RoleEditModalDemo initialRoles={["parent", "child"]} saveAttempted />
  ),
};

// Granting child on its own shows the student link picker.
export const GrantChildWithLink: Story = {
  render: () => <RoleEditModalDemo initialRoles={["child"]} />,
};
