import type { StaffKey } from "../types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** `?selected=` value -> key: a UUID is a user, anything else a name. */
export function parseStaffKey(
  param: string | null | undefined
): StaffKey | undefined {
  const value = param?.trim();
  if (!value) return undefined;
  return UUID_PATTERN.test(value)
    ? { kind: "user", id: value }
    : { kind: "name", name: value };
}

export function staffKeyToParam(key: StaffKey): string {
  return key.kind === "user" ? key.id : key.name;
}
