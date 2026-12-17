import { Role } from "@repo/types";

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

/**
 * Session lifetimes per role. End users may be on shared computers, so their
 * sessions are short and the cookie dies with the browser.
 * `idle`: signed out after this long without a request.
 * `absolute`: signed out after this long regardless of activity.
 */
export const SESSION_POLICY: Record<Role, { idle: number; absolute: number }> = {
  [Role.SUPER_ADMIN]: { idle: 15 * MIN, absolute: 4 * HOUR },
  [Role.ADMIN]:       { idle: 60 * MIN, absolute: 12 * HOUR },
  [Role.MANAGER]:     { idle: 60 * MIN, absolute: 12 * HOUR },
  [Role.USER]:        { idle: 30 * MIN, absolute: 8 * HOUR },
};

/** Only write lastSeenAt when it is older than this (saves a write per request). */
export const SESSION_TOUCH_INTERVAL = 60 * 1000;

/** Per-account lockout after repeated failed sign-ins. */
export const LOCKOUT = {
  staff:   { maxFailures: 5, lockFor: 30 * MIN },
  user:    { maxFailures: 8, lockFor: 15 * MIN },
};

export const OAUTH_STATE_TTL = 10 * MIN;
