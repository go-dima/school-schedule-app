import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Input, List } from "antd";
import { BottomSheet } from "@/primitives";
import { mockClasses } from "./fixtures/scheduleFixtures";
import { GetDayName } from "../utils/days";
import i18n from "../utils/i18n";

const t = i18n.t.bind(i18n);

// Sunday's classes from the shared schedule fixtures, as a long list the
// sheet body scrolls through.
const sundayClasses = mockClasses.filter(c =>
  c.slots.some(slot => slot.dayOfWeek === 0)
);

const Demo = ({ withSearch }: { withSearch: boolean }) => {
  const [open, setOpen] = useState(true);
  return (
    <BottomSheet
      open={open}
      onClose={() => setOpen(false)}
      title={
        withSearch ? (
          <Input placeholder={t("schedule.page.placeholders.searchClass")} />
        ) : (
          GetDayName(0)
        )
      }>
      <List
        dataSource={sundayClasses}
        renderItem={c => (
          <List.Item>
            <List.Item.Meta title={c.title} description={c.room} />
          </List.Item>
        )}
      />
    </BottomSheet>
  );
};

const meta: Meta<typeof Demo> = {
  title: "Primitives/BottomSheet",
  tags: ["visual-mobile"],
  component: Demo,
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "mobile2" },
  },
};
export default meta;
type Story = StoryObj<typeof Demo>;

export const Default: Story = { args: { withSearch: false } };

/** A search field in the header stays at 16px, so iOS doesn't zoom. */
export const WithSearchInTitle: Story = { args: { withSearch: true } };
