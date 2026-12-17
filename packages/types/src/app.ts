/**
 * Project identity. Change these when you start a new project (the obit
 * bootstrap sets `name`). Everything user-facing reads from here, so the end
 * user can be called a "Learner", "Customer", "Member"… without code changes.
 *
 * "Kiln" is the template's fictional demo product: its landing copy lives in
 * apps/web/src/content/landing.ts and its sample dashboard data in
 * apps/web/src/content/dashboard-demo.ts. Replace both for a real project.
 */
export const APP = {
  name:            "Kiln",
  tagline:         "Release notes people actually read.",
  /** What the product calls its end users (role USER). */
  userLabel:       "User",
  userLabelPlural: "Users",
} as const;
