import { describe, expect, it } from "vitest";
import {
  isRedundantOverride,
  parseUiModeOverride,
  resolveUiMode,
} from "./uiMode";

describe("isRedundantOverride", () => {
  it("is true when the override equals the detected device", () => {
    expect(
      isRedundantOverride({ detected: "mobile", override: "mobile" })
    ).toBe(true);
    expect(
      isRedundantOverride({ detected: "desktop", override: "desktop" })
    ).toBe(true);
  });

  it("is false for a different override or no override", () => {
    expect(
      isRedundantOverride({ detected: "mobile", override: "desktop" })
    ).toBe(false);
    expect(isRedundantOverride({ detected: "mobile", override: null })).toBe(
      false
    );
  });
});

describe("resolveUiMode", () => {
  it("uses the detected device when there is no override", () => {
    expect(resolveUiMode({ detected: "mobile", override: null })).toBe(
      "mobile"
    );
    expect(resolveUiMode({ detected: "desktop", override: null })).toBe(
      "desktop"
    );
  });

  it("lets the override win over the detected device", () => {
    expect(resolveUiMode({ detected: "mobile", override: "desktop" })).toBe(
      "desktop"
    );
    expect(resolveUiMode({ detected: "desktop", override: "mobile" })).toBe(
      "mobile"
    );
  });
});

describe("parseUiModeOverride", () => {
  it("accepts only known modes", () => {
    expect(parseUiModeOverride("mobile")).toBe("mobile");
    expect(parseUiModeOverride("desktop")).toBe("desktop");
    expect(parseUiModeOverride("tablet")).toBeNull();
    expect(parseUiModeOverride(null)).toBeNull();
  });
});
