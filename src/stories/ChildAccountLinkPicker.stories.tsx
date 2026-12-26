import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { ChildAccountLinkPicker } from "../components/ChildAccountLinkPicker";
import {
  EMPTY_CHILD_LINK_DRAFT,
  type ChildLinkDraft,
} from "../components/childAccountLink";
import type { Child } from "@/types";
import { makeChild } from "./fixtures/childFixtures";

// Students with no linked account (childrenApi.getUnlinkedChildren).
const unlinkedStudents: Child[] = [
  makeChild("s1", "נועה", "לוי", 2),
  makeChild("s2", "איתי", "כהן", 4),
  makeChild("s3", "מאיה", "אברהם", 4),
  makeChild("s4", "יונתן", "מזרחי", 6),
];

// The picker alone. The approval form (Pages/PendingApprovalsPage/Modal) and
// the roles modal (Components/RoleEditModal) show it in place.
function PickerDemo({
  initialDraft,
  students = unlinkedStudents,
}: {
  initialDraft: ChildLinkDraft;
  students?: Child[];
}) {
  const [draft, setDraft] = useState<ChildLinkDraft>(initialDraft);
  return (
    <div style={{ maxWidth: 480 }}>
      <ChildAccountLinkPicker
        students={students}
        value={draft}
        onChange={setDraft}
      />
    </div>
  );
}

const meta: Meta = {
  title: "Components/ChildAccountLinkPicker",
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj;

export const ExistingStudent: Story = {
  render: () => <PickerDemo initialDraft={EMPTY_CHILD_LINK_DRAFT} />,
};

export const ExistingStudentChosen: Story = {
  render: () => (
    <PickerDemo
      initialDraft={{ mode: "existing", childId: "s2", newChild: {} }}
    />
  ),
};

export const ExistingStudentNoneUnlinked: Story = {
  render: () => (
    <PickerDemo initialDraft={EMPTY_CHILD_LINK_DRAFT} students={[]} />
  ),
};

export const NewStudent: Story = {
  render: () => <PickerDemo initialDraft={{ mode: "new", newChild: {} }} />,
};

export const NewStudentFilled: Story = {
  render: () => (
    <PickerDemo
      initialDraft={{
        mode: "new",
        newChild: {
          firstName: "נועה",
          lastName: "לוי",
          grade: 2,
          groupNumber: 1,
        },
      }}
    />
  ),
};
