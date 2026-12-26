import { describe, expect, it } from "vitest";
import { scheduleCapabilities } from "./scheduleCapabilities";

describe("scheduleCapabilities", () => {
  it("offers every control on desktop", () => {
    expect(scheduleCapabilities("desktop")).toEqual({
      canChooseDraft: true,
      canPickView: true,
      canRefresh: true,
      canPrint: true,
      canAddChild: true,
      canPickClasses: true,
      showReadOnlyNotice: true,
    });
  });

  it("offers the draft switch, picking and the view tabs on mobile", () => {
    expect(scheduleCapabilities("mobile")).toEqual({
      canChooseDraft: true,
      canPickView: true,
      canRefresh: false,
      canPrint: false,
      canAddChild: false,
      canPickClasses: true,
      showReadOnlyNotice: false,
    });
  });
});
