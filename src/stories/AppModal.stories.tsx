import type { Meta, StoryObj } from "@storybook/react";
import {
  AppForm,
  AppModal,
  FormItem,
  Input,
  Switch,
  modalFooter,
} from "@/primitives";

const meta: Meta<typeof AppModal> = {
  title: "Primitives/AppModal",
  component: AppModal,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// A form in the app's dialog. The form look (bold labels, 16px between
// fields, 8px between a switch and the text before it) is AppForm's.
export const WithForm: Story = {
  render: () => (
    <AppModal open title="שיעור חדש" footer={modalFooter()} okText="שמור">
      <AppForm>
        <FormItem label="שם השיעור" required>
          <Input placeholder="לדוגמה: מתמטיקה" />
        </FormItem>
        <FormItem label="מורה">
          <Input placeholder="שם המורה" />
        </FormItem>
        <FormItem label="שיעור חובה">
          כן
          <Switch defaultChecked />
        </FormItem>
      </AppForm>
    </AppModal>
  ),
};
