// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CountIcon } from "./CountIcon";

const icon = <span data-testid="icon" />;

describe("CountIcon", () => {
  afterEach(cleanup);

  it("shows the icon without a count", () => {
    const { container } = render(<CountIcon icon={icon} />);
    expect(screen.getByTestId("icon")).toBeTruthy();
    expect(container.querySelector(".ant-badge")).toBeNull();
  });

  it("shows the icon at 0", () => {
    const { container } = render(<CountIcon icon={icon} count={0} />);
    expect(screen.getByTestId("icon")).toBeTruthy();
    expect(container.querySelector(".ant-badge")).toBeNull();
  });

  it("replaces the icon with a small badge above 0", () => {
    const { container } = render(<CountIcon icon={icon} count={3} />);
    expect(screen.queryByTestId("icon")).toBeNull();
    expect(container.querySelector(".ant-badge-count-sm")?.textContent).toBe(
      "3"
    );
  });
});

describe("CountIcon className", () => {
  afterEach(cleanup);

  it("goes on the icon, next to its own class", () => {
    render(
      <CountIcon
        icon={<span data-testid="icon" className="own" />}
        className="extra"
      />
    );
    expect(screen.getByTestId("icon").className).toBe("own extra");
  });

  it("goes on the badge", () => {
    const { container } = render(
      <CountIcon icon={icon} count={1} className="extra" />
    );
    expect(container.querySelector(".ant-badge.extra")).toBeTruthy();
  });
});
