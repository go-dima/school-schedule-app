import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { StaffPicker } from "@/elements/StaffPicker";
import { staffKeyToParam } from "../utils/staffKey";
import type { StaffMember } from "@/types";

const MEMBERS: StaffMember[] = [
  { key: { kind: "user", id: "user-1" }, label: "אורית שמש", teaches: true },
  { key: { kind: "user", id: "user-2" }, label: "מירב אלון", teaches: true },
  {
    key: { kind: "user", id: "user-3" },
    label: "יהונתן בן-אברהם כהן-לוינסון מהמחלקה לחינוך מיוחד",
    teaches: true,
  },
  { key: { kind: "name", name: "עידו כץ" }, label: "עידו כץ", teaches: false },
];

const Demo = ({
  initial,
  picker,
}: {
  initial?: string;
  picker?: "dropdown" | "sheet";
}) => {
  const [value, setValue] = useState<string | undefined>(initial);
  return (
    <StaffPicker
      members={MEMBERS}
      value={value}
      onChange={setValue}
      picker={picker}
      placeholder="בחר איש צוות"
    />
  );
};

const meta: Meta<typeof Demo> = {
  title: "Components/StaffPicker",
  component: Demo,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Demo>;

/** The desktop dropdown, unchanged. */
export const Dropdown: Story = {
  tags: ["visual-desktop"],
  args: { picker: "dropdown" },
};

/** The phone view: a name button that opens a sheet. Nothing picked. */
export const Sheet: Story = {
  tags: ["visual-mobile"],
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: { picker: "sheet" },
};

/** Picked, with a long name that wraps instead of truncating. */
export const SheetPicked: Story = {
  tags: ["visual-mobile"],
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: { picker: "sheet", initial: staffKeyToParam(MEMBERS[2].key) },
};
