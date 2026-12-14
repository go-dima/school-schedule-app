import { describe, expect, it } from "vitest";
import { detectDeviceType, detectDeviceTypeSafely } from "./device";

// A device as the browser describes it: does it match
// "(pointer: coarse) and (hover: none)"?
const env = (touchOnly: boolean) => ({
  matchMedia: () => ({ matches: touchOnly }),
});

const DEVICES = {
  iPhone: env(true),
  androidPhone: env(true),
  androidTablet: env(true),
  iPad: env(true),
  touchLaptop: env(false), // fine trackpad pointer, can hover
  desktop: env(false),
};

describe("detectDeviceType", () => {
  it("treats an iPhone as mobile", () => {
    expect(detectDeviceType(DEVICES.iPhone)).toBe("mobile");
  });

  it("treats an Android phone as mobile", () => {
    expect(detectDeviceType(DEVICES.androidPhone)).toBe("mobile");
  });

  it("treats an Android tablet as mobile", () => {
    expect(detectDeviceType(DEVICES.androidTablet)).toBe("mobile");
  });

  it("treats an iPad as mobile", () => {
    expect(detectDeviceType(DEVICES.iPad)).toBe("mobile");
  });

  it("treats a touch laptop as desktop", () => {
    expect(detectDeviceType(DEVICES.touchLaptop)).toBe("desktop");
  });

  it("treats a desktop as desktop", () => {
    expect(detectDeviceType(DEVICES.desktop)).toBe("desktop");
  });

  it("asks for a coarse pointer without hover", () => {
    const queries: string[] = [];
    detectDeviceType({
      matchMedia: query => {
        queries.push(query);
        return { matches: false };
      },
    });
    expect(queries).toEqual(["(pointer: coarse) and (hover: none)"]);
  });
});

describe("detectDeviceTypeSafely", () => {
  it("returns the detected device", () => {
    expect(detectDeviceTypeSafely(DEVICES.iPhone)).toBe("mobile");
    expect(detectDeviceTypeSafely(DEVICES.desktop)).toBe("desktop");
  });

  it("falls back to desktop when matchMedia throws", () => {
    expect(
      detectDeviceTypeSafely({
        matchMedia: () => {
          throw new Error("matchMedia failed");
        },
      })
    ).toBe("desktop");
  });

  it("treats a browser without matchMedia as desktop", () => {
    expect(detectDeviceTypeSafely({})).toBe("desktop");
  });
});
