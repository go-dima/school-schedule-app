import { describe, it, expect } from "vitest";
import i18n from "./i18n";
import { GetDayName } from "./days";

describe("GetDayName", () => {
  it("returns the short day name for each day of the week", () => {
    for (let day = 0; day <= 6; day++) {
      expect(GetDayName(day)).toBe(i18n.t(`days.short.${day}`));
    }
    expect(GetDayName(0)).toBe("ראשון");
  });

  it("returns an empty string for a value that is not a day", () => {
    for (const value of [-1, 7, 1.5, NaN]) {
      expect(GetDayName(value)).toBe("");
    }
  });
});
