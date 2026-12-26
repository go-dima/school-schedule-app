import { describe, expect, it } from "vitest";
import { isEmpty } from "./isEmpty";

describe("isEmpty", () => {
  it.each([null, undefined, false, ""])("is true for %s", value => {
    expect(isEmpty(value)).toBe(true);
  });

  it.each([0, "0", " ", true, "x", ["x"], []])("is false for %j", value => {
    expect(isEmpty(value as never)).toBe(false);
  });
});
