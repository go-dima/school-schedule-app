import { userEvent, within } from "@storybook/testing-library";

// For the mobile page stories: open the bar's filters sheet and return its
// queries. The page loads its rows first, so the button shows up late.
export async function openFiltersSheet(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.click(await canvas.findByRole("button", { name: /סינון/ }));
  return within(await within(document.body).findByRole("dialog"));
}

// Choose an option of the antd Select that `trigger` opens (options carry
// their text as `title`).
export async function chooseOption(trigger: HTMLElement, text: string) {
  await userEvent.click(trigger);
  await userEvent.click(await within(document.body).findByTitle(text));
}

// The footer's "סגור" button (the sheet's corner X has the same name).
export async function closeFiltersSheet(sheet: ReturnType<typeof within>) {
  const close = sheet
    .getAllByRole("button", { name: "סגור" })
    .find((button: HTMLElement) => button.classList.contains("ant-btn"))!;
  await userEvent.click(close);
}
