import type { Meta, StoryObj } from "@storybook/react";
import {
  AppButton,
  AppForm,
  FormItem,
  Input,
  Switch,
  Typography,
} from "@/primitives";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const meta: Meta<typeof AppForm> = {
  title: "Primitives/AppForm",
  component: AppForm,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// ClassForm's first fields and its double-lesson switch.
const Fields = () => (
  <>
    <FormItem label={t("form.class.nameLabel")} name="title" required>
      <Input placeholder={t("form.class.namePlaceholder")} />
    </FormItem>
    <FormItem label={t("form.class.teacherLabel")} name="teacher">
      <Input placeholder={t("form.class.teacherPlaceholder")} />
    </FormItem>
    <FormItem
      label={t("form.class.doubleLessonLabel")}
      name="isDouble"
      valuePropName="checked">
      <Switch
        checkedChildren={t("form.class.doubleLessonChecked")}
        unCheckedChildren={t("form.class.doubleLessonUnchecked")}
      />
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
      note={
        <Typography.Text type="danger">
          {t("pendingApprovals.childLink.incomplete")}
        </Typography.Text>
      }>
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
          {t("auth.login.loginButton")}
        </AppButton>
      }>
      <FormItem label={t("auth.login.emailLabel")} name="email">
        <Input />
      </FormItem>
      <FormItem label={t("auth.login.passwordLabel")} name="password">
        <Input.Password />
      </FormItem>
    </AppForm>
  ),
};
