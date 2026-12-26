import type { Meta, StoryObj } from "@storybook/react";
import { Button, Input, Select, Space, usePrimitivesMode } from "@/primitives";

// Proof that the Storybook helper reaches primitives (ADR 0007): the probe
// prints the mode a primitive would read, and its own width, which follows the
// `container` parameter. Nothing in the app reads the mode yet.
const Probe = () => {
  const mode = usePrimitivesMode();
  return (
    <div>
      <p>mode: {mode}</p>
      <p>The width of this box follows the container parameter.</p>
    </div>
  );
};

const meta: Meta<typeof Probe> = {
  title: "Primitives/Mode",
  component: Probe,
};

export default meta;
type Story = StoryObj<typeof Probe>;

// No parameter: desktop, no extra container.
export const Default: Story = {};

export const Mobile: Story = {
  parameters: { mode: "mobile" },
};

export const MobileCompact: Story = {
  parameters: { mode: "mobile", container: "compact" },
};

export const MobileMedium: Story = {
  parameters: { mode: "mobile", container: "medium" },
};

export const MobileExpanded: Story = {
  parameters: { mode: "mobile", container: "expanded" },
};

// One row of antd controls. Mobile mode makes each at least 44px tall from the
// theme alone (ADR 0007, #325); desktop mode keeps antd's 32px.
const Controls = () => (
  <Space direction="vertical">
    <Space wrap>
      <Button>Button</Button>
      <Button type="primary">Primary</Button>
      <Button size="small">Small</Button>
    </Space>
    <Space wrap>
      <Input placeholder="Input" />
      <Select
        placeholder="Select"
        popupMatchSelectWidth={false}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
      />
    </Space>
  </Space>
);

export const ControlsDesktop: StoryObj<typeof Controls> = {
  render: () => <Controls />,
};

export const ControlsMobile: StoryObj<typeof Controls> = {
  render: () => <Controls />,
  parameters: { mode: "mobile" },
};
