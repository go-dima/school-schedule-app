import type { Meta, StoryObj } from "@storybook/react";
import {
  AppButton,
  AppForm,
  FormItem,
  Input,
  Switch,
  Typography,
} from "@/primitives";

const meta: Meta<typeof AppForm> = {
  title: "Primitives/AppForm",
  component: AppForm,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const Fields = () => (
  <>
    <FormItem label="שם השיעור" name="title" required>
      <Input placeholder="לדוגמה: מתמטיקה" />
    </FormItem>
    <FormItem label="מורה" name="teacher">
      <Input placeholder="שם המורה" />
    </FormItem>
    <FormItem label="שיעור חובה">
      כן
      <Switch defaultChecked />
    </FormItem>
  </>
);

// The standard form: the fields, a 24px gap, then the shared footer on the
// left edge (primary rightmost) and nothing after it.
export const WithActions: Story = {
  render: () => (
    <AppForm
      actions={{
        save: { htmlType: "submit" },
        cancel: { onClick: () => {} },
      }}>
      <Fields />
    </AppForm>
  ),
};

// A note (warning or validation message) on its own line above the buttons.
export const WithNote: Story = {
  render: () => (
    <AppForm
      actions={{
        approve: { htmlType: "submit" },
        cancel: { onClick: () => {} },
      }}
      note={<Typography.Text type="danger">יש לבחור תפקיד</Typography.Text>}>
      <Fields />
    </AppForm>
  ),
};

// A custom footer (the auth pages): a full-width submit in the same footer
// item, with the same spacing.
export const CustomFooter: Story = {
  render: () => (
    <AppForm
      footer={
        <AppButton type="primary" htmlType="submit" size="large" block>
          כניסה
        </AppButton>
      }>
      <FormItem label="אימייל" name="email">
        <Input />
      </FormItem>
      <FormItem label="סיסמה" name="password">
        <Input.Password />
      </FormItem>
    </AppForm>
  ),
};
