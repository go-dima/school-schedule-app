import type { UserRole } from "../types";
import type { ToggleGroupColor } from "../primitives";

// The antd preset Tag colors ToggleGroup.css has active-state classes
// for -- the set any "colored" role UI (Tag, ToggleGroup option) can
// actually render consistently.
export type RoleTagColor = ToggleGroupColor;

export const ROLE_TAG_COLORS: Record<UserRole, RoleTagColor> = {
  admin: "red",
  staff: "orange",
  parent: "blue",
  child: "green",
  moderator: "purple",
};
