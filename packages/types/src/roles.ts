import { PERMISSIONS as P, Permission } from "./permissions.js";
import { Role } from "./enums.js";

/** Role → permissions. The Super Admin deliberately holds nothing else. */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [Role.SUPER_ADMIN]: [P.ADMIN_MANAGE, P.ACTIVITY_VIEW],
  [Role.ADMIN]: [
    P.MANAGER_MANAGE, P.USER_VIEW, P.USER_MANAGE, P.SETTINGS_EDIT, P.ACTIVITY_VIEW,
    P.CONTENT_CREATE, P.CONTENT_EDIT, P.CONTENT_PUBLISH,
  ],
  // An Admin's assistant: can see users and prepare content, cannot publish,
  // change settings or manage the team.
  [Role.MANAGER]: [P.USER_VIEW, P.CONTENT_CREATE, P.CONTENT_EDIT],
  [Role.USER]:    [P.OWN_PROFILE_EDIT],
};

export const roleHasPermission = (role: Role, permission: Permission): boolean =>
  (ROLE_PERMISSIONS[role] ?? []).includes(permission);

/** Where each role lands after sign-in. Managers share the Admin area; the nav shows only what they may use. */
export const HOME_BY_ROLE: Record<Role, string> = {
  [Role.SUPER_ADMIN]: "/super",
  [Role.ADMIN]:       "/admin",
  [Role.MANAGER]:     "/admin",
  [Role.USER]:        "/app",
};

export const STAFF_ROLES: readonly Role[] = [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER];
