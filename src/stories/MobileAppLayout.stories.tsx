import type { Meta, StoryObj } from "@storybook/react";
import { PageCard, PageLoading } from "@/primitives";
import MobileAppLayout from "../layouts/MobileAppLayout";
import { MobileShell } from "./fixtures/mobileShell";
import { demoCopy } from "./fixtures/demoCopy";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

const page = <PageCard>{demoCopy.mobilePageContent}</PageCard>;

const meta: Meta<typeof MobileAppLayout> = {
  title: "Layouts/MobileAppLayout",
  tags: ["visual-mobile"],
  component: MobileAppLayout,
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "mobile2" },
  },
};

export default meta;
type Story = StoryObj<typeof MobileAppLayout>;

export const Parent: Story = {
  render: () => <MobileShell page={page} />,
};

export const Loading: Story = {
  render: () => (
    <MobileShell page={<PageLoading label={t("schedule.page.loading")} />} />
  ),
};

// A computer with "mobile view" switched on in the profile menu.
export const ComputerWithMobileViewOn: Story = {
  render: () => <MobileShell page={page} detected="desktop" />,
};
