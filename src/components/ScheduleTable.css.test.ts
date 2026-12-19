import { describe, expect, it } from "vitest";
import css from "./ScheduleTable.css?raw";

// jsdom does no layout, so this pins the CSS itself. The visual diff runs in
// Chromium only, and the bug this guards against shows only in Firefox.

// The declarations of the first rule whose selector is exactly `selector`.
const ruleBody = (selector: string): string => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .match(new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`));
  if (!match) throw new Error(`No rule for ${selector}`);
  return match[1];
};

describe("ScheduleTable.css row height", () => {
  // A <td> with height: 1px makes Firefox resolve .schedule-cell's
  // height: 100% against 1px: the cell stays at its 60px min-height and
  // every taller card spills over the rows below. The cells use
  // height: 100% under a table with height: 1px instead, which grows rows
  // to fit their cards in Chrome, Safari and Firefox alike.
  it.each([".day-column", ".time-column"])(
    "%s fills its row with height: 100%%, not the 1px trick",
    selector => {
      const body = ruleBody(selector);
      expect(body).toMatch(/(^|;)\s*height:\s*100%/);
      expect(body).not.toMatch(/(^|;)\s*height:\s*1px/);
    }
  );

  it("gives the table the height: 1px the cells' 100% resolves against", () => {
    expect(ruleBody(".schedule-table table")).toMatch(/height:\s*1px/);
  });
});
