// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EmailText } from "./EmailText";

describe("EmailText", () => {
  afterEach(cleanup);

  it("renders an ltr span with the full address as its title", () => {
    render(<EmailText email="noa@example.com" className="extra" />);
    const span = screen.getByText("noa@example.com");
    expect(span.getAttribute("dir")).toBe("ltr");
    expect(span.getAttribute("title")).toBe("noa@example.com");
    expect(span.className).toBe("email-text extra");
  });

  it("renders nothing without an email", () => {
    const { container } = render(<EmailText email={undefined} />);
    expect(container.innerHTML).toBe("");
  });

  it("copyable adds antd's copy button", () => {
    render(<EmailText email="noa@example.com" copyable />);
    expect(screen.getByRole("button")).toBeTruthy();
  });
});
