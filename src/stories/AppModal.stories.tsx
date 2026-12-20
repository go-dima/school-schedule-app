import type { Meta, StoryObj } from "@storybook/react";
import { AppModal, Form, Input, Switch, modalFooter } from "@/primitives";

const meta: Meta<typeof AppModal> = {
  title: "Primitives/AppModal",
  component: AppModal,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// A form in the app's dialog: bold labels, 16px between fields, and 8px
// between a switch and the text before it (AppModal.css).
export const WithForm: Story = {
  render: () => (
    <AppModal open title="שיעור חדש" footer={modalFooter()} okText="שמור">
      <Form layout="vertical">
        <Form.Item label="שם השיעור" required>
          <Input placeholder="לדוגמה: מתמטיקה" />
        </Form.Item>
        <Form.Item label="מורה">
          <Input placeholder="שם המורה" />
        </Form.Item>
        <Form.Item label="שיעור חובה">
          כן
          <Switch defaultChecked />
        </Form.Item>
      </Form>
    </AppModal>
  ),
};
