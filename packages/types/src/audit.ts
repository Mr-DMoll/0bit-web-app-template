export const AuditAction = {
  // Sessions
  LOGIN_PASSWORD:         "auth.login.password",
  LOGIN_GOOGLE:           "auth.login.google",
  LOGIN_FAILED:           "auth.login.failed",
  LOGIN_LOCKED:           "auth.login.locked",
  LOGIN_REFUSED:          "auth.login.refused",
  LOGOUT:                 "auth.logout",
  LOGOUT_ALL:             "auth.logout_all",
  USER_REGISTERED:        "user.registered",

  // Super Admin → Admins
  ADMIN_INVITED:          "admin.invited",
  ADMIN_INVITE_RESENT:    "admin.invite_resent",
  ADMIN_ACTIVATED:        "admin.activated",
  ADMIN_DEACTIVATED:      "admin.deactivated",
  ADMIN_REACTIVATED:      "admin.reactivated",

  // Admin → Managers
  MANAGER_INVITED:        "manager.invited",
  MANAGER_INVITE_RESENT:  "manager.invite_resent",
  MANAGER_ACTIVATED:      "manager.activated",
  MANAGER_DEACTIVATED:    "manager.deactivated",
  MANAGER_REACTIVATED:    "manager.reactivated",

  // Admins / Managers → end users
  USER_VIEWED:            "user.viewed",
  USER_DEACTIVATED:       "user.deactivated",
  USER_REACTIVATED:       "user.reactivated",
} as const;

export type AuditActionType = (typeof AuditAction)[keyof typeof AuditAction];
