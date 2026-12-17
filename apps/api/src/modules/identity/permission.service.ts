import { Permission, Role, UserStatus, roleHasPermission } from "@repo/types";

export interface Actor {
  id:     string;
  role:   Role;
  status: UserStatus;
}

/**
 * The ONE authorisation check. Every route and service asks `can()`;
 * nothing checks roles directly.
 *
 * `resource` is reserved for scoped checks (e.g. "only records of their own
 * branch"). A project that needs them adds the rule here, in one place.
 */
export function can(actor: Actor | undefined | null, permission: Permission, _resource?: unknown): boolean {
  if (!actor || actor.status !== UserStatus.ACTIVE) return false;
  return roleHasPermission(actor.role, permission);
}
