/**
 * Permissions are named actions. Every check goes through the API's single
 * `can()` permission service; routes declare the one permission they need.
 * Roles get permissions in roles.ts. Add your project's own permissions here
 * (e.g. `order.refund`), then grant them to roles.
 */
export const PERMISSIONS = {
  // Super Admin only
  ADMIN_MANAGE:     "admin.manage",     // add / deactivate / reactivate Admins
  ACTIVITY_VIEW:    "activity.view",    // read the activity log

  // Admin (some shared with Managers)
  MANAGER_MANAGE:   "manager.manage",   // add / deactivate / reactivate Managers
  USER_VIEW:        "user.view",        // list end users; viewing one is audited
  USER_MANAGE:      "user.manage",      // deactivate / reactivate end users
  SETTINGS_EDIT:    "settings.edit",
  CONTENT_CREATE:   "content.create",   // starting points for your product's data
  CONTENT_EDIT:     "content.edit",
  CONTENT_PUBLISH:  "content.publish",

  // End user
  OWN_PROFILE_EDIT: "own_profile.edit",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
