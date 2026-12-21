// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PageTitle } from "./PageTitle";

const icon = <span data-testid="icon" />;

describe("PageTitle", () => {
  afterEach(cleanup);

  it("renders the level's heading with the icon slot first, then the text", () => {
    const { container } = render(
      <PageTitle title="Title" icon={icon} level={3} className="extra" />
    );
    const heading = container.querySelector("h3")!;
    expect(heading.className).toContain("app-page-title");
    expect(heading.className).toContain("extra");
    const [slot, text] = Array.from(heading.children);
    expect(slot.className).toBe("app-page-title__icon");
    expect(slot.querySelector("[data-testid=icon]")).toBeTruthy();
    expect(text.className).toBe("app-page-title__text");
    expect(text.textContent).toBe("Title");
  });

  it("puts the count badge in the icon slot", () => {
    const { container } = render(
      <PageTitle title="Title" icon={icon} count={2} level={5} />
    );
    const slot = container.querySelector("h5 .app-page-title__icon")!;
    expect(slot.querySelector("[data-testid=icon]")).toBeNull();
    expect(slot.querySelector(".ant-badge")?.textContent).toBe("2");
  });
});
