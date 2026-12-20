// @vitest-environment jsdom
import { useState } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ConfigProvider } from "antd";
import { AppModal } from "./AppModal";

const modalRoot = () =>
  document.querySelector(".ant-modal-root") as HTMLElement | null;

// A field with its own state: it shows whether the content was remounted.
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>count {count}</button>;
}

describe("AppModal", () => {
  afterEach(cleanup);

  it("adds the app-modal class to the modal root", () => {
    render(<AppModal open title="כותרת" />);
    expect(modalRoot()?.classList.contains("app-modal")).toBe(true);
  });

  it("keeps a caller's rootClassName next to its own", () => {
    render(<AppModal open title="כותרת" rootClassName="extra" />);
    expect(modalRoot()?.classList.contains("app-modal")).toBe(true);
    expect(modalRoot()?.classList.contains("extra")).toBe(true);
  });

  it("has no footer by default", () => {
    render(<AppModal open title="כותרת" />);
    expect(document.querySelector(".ant-modal-footer")).toBeNull();
  });

  it("starts its content fresh on every open", async () => {
    // No motion: jsdom never ends the close animation that unmounts the
    // content.
    const ui = (open: boolean) => (
      <ConfigProvider theme={{ token: { motion: false } }}>
        <AppModal open={open} title="כותרת">
          <Counter />
        </AppModal>
      </ConfigProvider>
    );
    const { rerender } = render(ui(true));
    fireEvent.click(screen.getByText("count 0"));
    expect(screen.getByText("count 1")).toBeTruthy();

    rerender(ui(false));
    await waitFor(() => expect(screen.queryByText("count 1")).toBeNull());
    rerender(ui(true));
    expect(screen.getByText("count 0")).toBeTruthy();
  });
});
