import { within } from "@storybook/testing-library";

// For the mobile table stories: wait for the cards (the page loads its rows
// first), then fail the story if the page scrolls sideways. The visual
// runner fails a story that ends on the error screen, so the 320px rule is
// checked in every run, not by eye.
export async function noSidewaysScroll(canvasElement: HTMLElement) {
  await within(canvasElement).findAllByRole("listitem");
  const page = document.documentElement;
  if (page.scrollWidth > page.clientWidth) {
    throw new Error(
      `The page scrolls sideways: ${page.scrollWidth}px of content in ${page.clientWidth}px`
    );
  }
}
