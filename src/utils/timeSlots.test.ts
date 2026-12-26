import { describe, expect, it } from "vitest";
import { formatTimeRange } from "./timeSlots";

describe("formatTimeRange", () => {
  it("drops the seconds and puts the end first (read right to left)", () => {
    expect(formatTimeRange("08:30:00", "09:15:00")).toBe("09:15 - 08:30");
  });

  it("keeps HH:MM as it is", () => {
    expect(formatTimeRange("08:30", "09:15")).toBe("09:15 - 08:30");
  });

  it("returns the one time that is present", () => {
    expect(formatTimeRange("", "09:15:00")).toBe("09:15");
    expect(formatTimeRange("08:30:00", "")).toBe("08:30");
  });

  it("returns an empty string when both times are missing", () => {
    expect(formatTimeRange("", "")).toBe("");
  });
});
