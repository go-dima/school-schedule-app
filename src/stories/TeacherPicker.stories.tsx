import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Form, Typography } from "antd";
import { TeacherPicker } from "@/elements/TeacherPicker";
import type { StaffMember } from "@/types";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const MEMBERS: StaffMember[] = [
  {
    key: { kind: "user", id: "user-1" },
    label: "אורית שמש",
    teaches: true,
  },
  {
    key: { kind: "user", id: "user-2" },
    label: "מירב אלון",
    teaches: true,
  },
  {
    key: { kind: "name", name: "עידו כץ" },
    label: "עידו כץ",
    teaches: true,
  },
];

// Inside a Form.Item, as in ClassForm / ScheduleOverrideForm, with the
// current field value echoed below so free text can be checked.
const InForm = (args: { members: StaffMember[] }) => {
  const [form] = Form.useForm();
  const [value, setValue] = useState<string | undefined>();
  return (
    <Form
      form={form}
      layout="vertical"
      style={{ maxWidth: 320 }}
      onValuesChange={(_, all) => setValue(all.teacher)}>
      <Form.Item name="teacher" label={t("form.class.teacherLabel")}>
        <TeacherPicker
          members={args.members}
          placeholder={t("form.class.teacherPlaceholder")}
        />
      </Form.Item>
      <Typography.Text data-testid="teacher-value">
        {`value: ${value ?? ""}`}
      </Typography.Text>
    </Form>
  );
};

const meta: Meta<typeof InForm> = {
  title: "Elements/TeacherPicker",
  component: InForm,
  parameters: { layout: "padded" },
  args: { members: MEMBERS },
};

export default meta;
type Story = StoryObj<typeof InForm>;

export const WithStaff: Story = {};

export const NoStaffLoaded: Story = {
  args: { members: [] },
};
