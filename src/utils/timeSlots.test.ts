// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { formatTimeRange } from "./timeSlots";

const LRI = "\u2066";
const PDI = "\u2069";

describe("formatTimeRange", () => {
  it("drops the seconds and puts the start first, in an isolated left-to-right run", () => {
    expect(formatTimeRange("08:30:00", "09:15:00")).toBe(
      `${LRI}08:30 - 09:15${PDI}`
    );
  });

  it("keeps HH:MM as it is", () => {
    expect(formatTimeRange("08:30", "09:15")).toBe(`${LRI}08:30 - 09:15${PDI}`);
  });

  it("returns the one time that is present", () => {
    expect(formatTimeRange("", "09:15:00")).toBe("09:15");
    expect(formatTimeRange("08:30:00", "")).toBe("08:30");
  });

  it("returns an empty string when both times are missing", () => {
    expect(formatTimeRange("", "")).toBe("");
  });

  // On screen the start is on the left and the end on the right: the run is
  // isolated and left to right, so what is around it (a Hebrew day name, a
  // slot name, a page that is left to right) cannot reorder it. The browser
  // lays out the DOM order of an LTR isolate left to right, so the DOM order
  // is the screen order.
  it("renders start before end, isolated from the text around it, in a right-to-left page", () => {
    const paragraph = document.createElement("p");
    paragraph.dir = "rtl";
    paragraph.textContent = `יום ראשון ${formatTimeRange("08:00:00", "08:45:00")} (שיעור ראשון)`;

    const text = paragraph.textContent ?? "";
    expect(text.indexOf("08:00")).toBeLessThan(text.indexOf("08:45"));
    const open = text.indexOf(LRI);
    const close = text.indexOf(PDI);
    expect(text.slice(open + 1, close)).toBe("08:00 - 08:45");
    // Nothing of the run is outside the isolate.
    expect(text.indexOf("08:00")).toBeGreaterThan(open);
    expect(text.indexOf("08:45")).toBeLessThan(close);
    expect(text.split(LRI)).toHaveLength(2);
  });
});
