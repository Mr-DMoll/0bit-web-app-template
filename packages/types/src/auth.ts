import { z } from "zod";
import { Role, UserStatus } from "./enums.js";

// ── Shared rules ─────────────────────────────────────────────────────────────

/** Usernames (end users without email): 3–30 chars, letters, digits, dot, underscore, hyphen. */
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(/^[a-z0-9._-]+$/, "Use only letters, numbers, dots, dashes and underscores");

/**
 * End-user passwords: length over complexity (NIST SP 800-63B). Long and
 * memorable beats short and complex, especially on shared computers.
 */
export const userPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long");

/** Super Admin password: long, checked at seed time. */
export const staffPasswordSchema = z
  .string()
  .min(14, "Super Admin password must be at least 14 characters")
  .max(128);

// ── Requests ─────────────────────────────────────────────────────────────────

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(50),
  username:  usernameSchema,
  password:  userPasswordSchema,
});

export const userLoginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1, "Password is required").max(128),
});

/** Super Admin sign-in at /staff. Username (or the seeded email) + password. */
export const staffLoginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, "Username is required").max(254),
  password: z.string().min(1, "Password is required").max(128),
});

export const inviteStaffSchema = z.object({
  email:     z.string().trim().toLowerCase().email("Enter a valid email address"),
  firstName: z.string().trim().min(1, "First name is required").max(50),
  lastName:  z.string().trim().max(50).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type UserLoginInput    = z.infer<typeof userLoginSchema>;
export type StaffLoginInput      = z.infer<typeof staffLoginSchema>;
export type InviteStaffInput     = z.infer<typeof inviteStaffSchema>;

// ── Responses ────────────────────────────────────────────────────────────────

/** What the API returns for the signed-in user. Never includes secrets. */
export interface SessionUser {
  id:        string;
  role:      Role;
  status:    UserStatus;
  firstName: string | null;
  lastName:  string | null;
  email:     string | null;
  username:  string | null;
  avatarUrl: string | null;
}

/** An Admin (for the Super Admin) or a Manager (for Admins). */
export interface StaffSummary {
  id:              string;
  email:           string | null;
  firstName:       string | null;
  lastName:        string | null;
  status:          UserStatus;
  invitedAt:       string | null;
  lastLoginAt:     string | null;
  deactivatedAt:   string | null;
  createdAt:       string;
}

/** An end user (role USER) as Admins and Managers see them. */
export interface UserSummary {
  id:          string;
  firstName:   string | null;
  lastName:    string | null;
  email:       string | null;
  username:    string | null;
  status:      UserStatus;
  /** How they sign in: "google", "password" or both. */
  signIn:      ("google" | "password")[];
  lastLoginAt: string | null;
  createdAt:   string;
}

export interface AuditEntry {
  id:         string;
  action:     string;
  actor:      { id: string; name: string } | null;
  targetType: string | null;
  targetId:   string | null;
  ip:         string | null;
  createdAt:  string;
}

