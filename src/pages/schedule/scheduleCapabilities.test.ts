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

  it("offers only the view tabs on mobile (read-only committed view)", () => {
    expect(scheduleCapabilities("mobile")).toEqual({
      canChooseDraft: false,
      canPickView: true,
      canRefresh: false,
      canPrint: false,
      canAddChild: false,
      // Closed until the last layer (#384) turns mobile selection on.
      canPickClasses: false,
      showReadOnlyNotice: false,
    });
  });
});
