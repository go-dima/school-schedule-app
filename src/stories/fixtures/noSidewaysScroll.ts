import { within } from "@storybook/testing-library";

// For the mobile table stories: wait for the cards (the page loads its rows
// first), then fail the story if the page scrolls sideways. The visual
// runner fails a story that ends on the error screen, so the 320px rule is
// checked in every run, not by eye.
export async function noSidewaysScroll(canvasElement: HTMLElement) {
  await within(canvasElement).findAllByRole("listitem");
  // The page itself, and the mobile shell's content area (it scrolls on its
  // own, so a wide child does not show on the document).
  const scrollers = [
    document.documentElement,
    ...document.querySelectorAll<HTMLElement>(".mobile-app-content"),
  ];
  for (const scroller of scrollers) {
    if (scroller.scrollWidth > scroller.clientWidth) {
      throw new Error(
        `The page scrolls sideways: ${scroller.scrollWidth}px of content in ${scroller.clientWidth}px`
      );
    }
  }
}
