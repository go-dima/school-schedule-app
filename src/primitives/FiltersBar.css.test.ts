import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// jsdom does not evaluate @container (ADR 0005), so the one thing a unit test
// can hold is that the bar has a single stacking threshold: the stacked row
// and the full-width mobile Add row must flip at the same width.
const css = readFileSync(resolve(__dirname, "FiltersBar.css"), "utf8");

describe("FiltersBar.css", () => {
  it("stacks at one container width, in one block", () => {
    const queries = css.match(/@container filters-bar \([^)]*\)/g) ?? [];

    expect(queries.length).toBeGreaterThan(0);
    expect(new Set(queries).size).toBe(1);
    expect(queries[0]).toBe("@container filters-bar (max-width: 764px)");
    expect(queries).toHaveLength(1);
  });

  it("does not depend on antd's markup", () => {
    expect(css).not.toMatch(/\.ant-space/);
    expect(css).not.toMatch(/:has\(/);
  });
});
