// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PageHeader } from "./PageHeader";

const header = () => document.querySelector(".page-header") as HTMLElement;

describe("PageHeader", () => {
  afterEach(cleanup);

  it("puts the title first, then the actions (DOM order: RTL rightmost first)", () => {
    render(
      <PageHeader
        title={<h2>בקשות ממתינות</h2>}
        actions={<button>רענן</button>}
      />
    );

    expect(Array.from(header().children).map(child => child.tagName)).toEqual([
      "H2",
      "BUTTON",
    ]);
  });

  it("renders the title alone without actions", () => {
    render(<PageHeader title={<h2>בקשות ממתינות</h2>} />);

    expect(header().children).toHaveLength(1);
  });

  it("keeps a caller's className next to its own", () => {
    render(<PageHeader title={<h2>כותרת</h2>} className="extra" />);

    expect(header().classList.contains("extra")).toBe(true);
  });
});
