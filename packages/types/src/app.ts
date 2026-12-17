/**
 * Project identity. Change these when you start a new project (the obit
 * bootstrap sets `name`). Everything user-facing reads from here, so the end
 * user can be called a "Learner", "Customer", "Member"… without code changes.
 */
export const APP = {
  name:            "0bit App",
  tagline:         "Built on the 0bit web app template",
  /** What the product calls its end users (role USER). */
  userLabel:       "User",
  userLabelPlural: "Users",
} as const;
