import { describe, expect, it } from "vitest";
import { parseStaffKey, staffKeyToParam } from "./staffKey";

const USER_ID = "11111111-1111-4111-8111-111111111111";

describe("staff keys", () => {
  it("parses a UUID as a user and anything else as a trimmed name", () => {
    expect(parseStaffKey(USER_ID)).toEqual({ kind: "user", id: USER_ID });
    expect(parseStaffKey(USER_ID.toUpperCase())).toEqual({
      kind: "user",
      id: USER_ID.toUpperCase(),
    });
    expect(parseStaffKey(" עידו כץ ")).toEqual({
      kind: "name",
      name: "עידו כץ",
    });
  });

  it("returns undefined for a missing or blank param", () => {
    expect(parseStaffKey(null)).toBeUndefined();
    expect(parseStaffKey(undefined)).toBeUndefined();
    expect(parseStaffKey("  ")).toBeUndefined();
  });

  it("round-trips through the URL param", () => {
    const keys = [
      { kind: "user", id: USER_ID } as const,
      { kind: "name", name: "בת שירות 1" } as const,
    ];
    keys.forEach(key =>
      expect(parseStaffKey(staffKeyToParam(key))).toEqual(key)
    );
  });
});
