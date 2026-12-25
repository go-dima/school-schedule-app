import type { RoleSetError } from "@/services/roleRules";

// The message key of each role-set error (validateRoleSet), shown in the
// role-edit modal.
export const ROLE_SET_ERROR_KEYS: Record<RoleSetError, string> = {
  noRoles: "userManagement.page.noRolesValidationError",
  exclusiveCombined: "userManagement.page.childExclusiveValidationError",
  elevatedWithoutBase: "userManagement.page.baseRoleValidationError",
};
