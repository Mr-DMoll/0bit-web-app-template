/**
 * OpenAPI 3 description of the API, served as Swagger UI at /api/v1/docs and
 * as JSON at /api/v1/openapi.json.
 *
 * House rule: every endpoint is documented here. `test/openapi.test.ts`
 * fails if a route exists in the app but not in this file (or the reverse).
 *
 * Request bodies come from the same Zod schemas the routes validate with
 * (`packages/types`), so the docs cannot drift from the real validation.
 */
import { z } from "zod";
import {
  APP, HttpStatus, Role, UserStatus,
  inviteStaffSchema, userLoginSchema, registerSchema, staffLoginSchema,
} from "@repo/types";

type Schema = Record<string, unknown>;

const fromZod = (schema: z.ZodType): Schema =>
  z.toJSONSchema(schema, { target: "openapi-3.0", io: "input" }) as Schema;

const ref = (name: string): Schema => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: Schema) => ({ content: { "application/json": { schema } } });
const body = (schema: Schema) => ({ required: true, ...json(schema) });
const ok = (description: string, schema?: Schema) => (schema ? { description, ...json(schema) } : { description });
const err = (name: string) => ({ $ref: `#/components/responses/${name}` });
const nullable = (type: string, extra: Schema = {}): Schema => ({ type, nullable: true, ...extra });

/** Standard error responses, keyed by status code. */
const ERRORS = {
  BadRequest:         HttpStatus.BAD_REQUEST,
  Unauthorized:       HttpStatus.UNAUTHORIZED,
  Forbidden:          HttpStatus.FORBIDDEN,
  NotFound:           HttpStatus.NOT_FOUND,
  Conflict:           HttpStatus.CONFLICT,
  TooManyRequests:    HttpStatus.TOO_MANY_REQUESTS,
  ServiceUnavailable: HttpStatus.SERVICE_UNAVAILABLE,
} as const;
const e = (...names: (keyof typeof ERRORS)[]) =>
  Object.fromEntries(names.map((n) => [String(ERRORS[n]), err(n)]));

const SESSION = [{ session: [] }];
const ID_PARAM = { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } };
const REDIRECT_TO = { type: "object", required: ["redirectTo"], properties: { redirectTo: { type: "string", example: "/app" } } };
const STAFF_RESULT = (withEmail: boolean): Schema => ({
  type: "object",
  required: ["staff"],
  properties: {
    staff: ref("StaffSummary"),
    ...(withEmail ? { emailSent: nullable("boolean", { description: "false: email not configured or failed; they can still sign in with Google. null: no email was needed." }) } : {}),
  },
});
const USER_RESULT: Schema = { type: "object", required: ["user"], properties: { user: ref("UserSummary") } };

/** The five endpoints shared by "Super Admin → Admins" and "Admin → Managers" (staff.routes.ts). */
function staffPaths(base: string, tag: string, label: string): Record<string, unknown> {
  const a = label === "Admin" ? "an" : "a";
  return {
    [`${base}/overview`]: {
      get: {
        tags: [tag], summary: `${label} counts and recent sign-in problems`, security: SESSION,
        responses: {
          [HttpStatus.OK]: ok("Overview", {
            type: "object",
            properties: {
              counts: { type: "object", properties: { active: { type: "integer" }, invited: { type: "integer" }, deactivated: { type: "integer" } } },
              last7Days: { type: "object", properties: { failedSignIns: { type: "integer" }, lockoutsOrRefusals: { type: "integer" } } },
            },
          }),
          ...e("Unauthorized", "Forbidden"),
        },
      },
    },
    [base]: {
      get: {
        tags: [tag], summary: `List ${label}s`, security: SESSION,
        responses: { [HttpStatus.OK]: ok(`${label}s, newest first`, { type: "object", properties: { items: { type: "array", items: ref("StaffSummary") } } }), ...e("Unauthorized", "Forbidden") },
      },
      post: {
        tags: [tag], summary: `Add ${a} ${label}`, security: SESSION,
        description: "The account exists at once (status INVITED until their first Google sign-in). The email is a notification only.",
        requestBody: body(ref("InviteStaffInput")),
        responses: { [HttpStatus.CREATED]: ok(`${label} added`, STAFF_RESULT(true)), ...e("BadRequest", "Unauthorized", "Forbidden", "Conflict", "TooManyRequests") },
      },
    },
    [`${base}/{id}/resend`]: {
      post: {
        tags: [tag], summary: "Email the notification again (only while not signed in yet)", security: SESSION,
        parameters: [ID_PARAM],
        responses: { [HttpStatus.OK]: ok("Sent (or not, see emailSent)", STAFF_RESULT(true)), ...e("BadRequest", "Unauthorized", "Forbidden", "NotFound", "Conflict", "TooManyRequests") },
      },
    },
    [`${base}/{id}/deactivate`]: {
      post: {
        tags: [tag], summary: `Deactivate ${a} ${label} (signs them out everywhere)`, security: SESSION,
        parameters: [ID_PARAM],
        responses: { [HttpStatus.OK]: ok("Deactivated", STAFF_RESULT(false)), ...e("BadRequest", "Unauthorized", "Forbidden", "NotFound", "Conflict") },
      },
    },
    [`${base}/{id}/reactivate`]: {
      post: {
        tags: [tag], summary: `Reactivate ${a} ${label}`, security: SESSION,
        description: "Back to ACTIVE if they had signed in before, otherwise back to INVITED with a new notification email.",
        parameters: [ID_PARAM],
        responses: { [HttpStatus.OK]: ok("Reactivated", STAFF_RESULT(true)), ...e("BadRequest", "Unauthorized", "Forbidden", "NotFound", "Conflict", "TooManyRequests") },
      },
    },
  };
}

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: `${APP.name} API`,
    version: "0.1.0",
    description: [
      "The API behind the web app and its dashboards.",
      "",
      "**How to try it:** sign in on this site first (`/login` or `/staff`) in the same browser.",
      "Your session cookie is sent with every *Try it out* request, so you only see what your role allows.",
      "",
      "**Rules:** every non-GET request must come from this site's origin (CSRF protection; Swagger UI on this page does that).",
      "Errors use `{ status, message, code? }`; validation errors add `fields`.",
      "Status codes in the code are named (`HttpStatus.*` in `packages/types`).",
      "",
      "Add your project's endpoints here as you build them; `test/openapi.test.ts` fails if one is missing.",
    ].join("\n"),
  },
  servers: [{ url: "/api/v1", description: "This site (the web app forwards /api/v1 to the API)" }],
  tags: [
    { name: "Health" },
    { name: "Auth", description: "Sign-in, sessions and sign-out for every role" },
    { name: "Super Admin: Admins", description: "Super Admin only (`admin.manage`). Admins are deactivated, never deleted." },
    { name: "Admin: Managers", description: "Admins only (`manager.manage`). Managers are an Admin's assistants." },
    { name: "Admin: Users", description: "End users. List and view: `user.view` (Admins and Managers; viewing one person is audited). Deactivate / reactivate: `user.manage` (Admins)." },
    { name: "Activity log", description: "Read the audit log (`activity.view`)" },
  ],
  components: {
    securitySchemes: {
      session: {
        type: "apiKey", in: "cookie", name: "app_session",
        description: "httpOnly session cookie set at sign-in (`__Host-app_session` in production). Sign in on the site; the browser sends it automatically.",
      },
    },
    schemas: {
      Error: {
        type: "object", required: ["status", "message"],
        properties: {
          status: { type: "string", enum: ["fail", "error"] },
          message: { type: "string", description: "Safe to show the user" },
          code: { type: "string", description: "Machine-readable reason, e.g. `invalid_credentials`, `locked`, `email_in_use`" },
        },
      },
      ValidationError: {
        type: "object", required: ["status", "message"],
        properties: {
          status: { type: "string", enum: ["fail"] },
          message: { type: "string" },
          fields: { type: "object", additionalProperties: { type: "array", items: { type: "string" } } },
        },
      },
      Role: { type: "string", enum: Object.values(Role) },
      UserStatus: { type: "string", enum: Object.values(UserStatus) },
      SessionUser: {
        type: "object", required: ["id", "role", "status"],
        properties: {
          id: { type: "string", format: "uuid" },
          role: ref("Role"),
          status: ref("UserStatus"),
          firstName: nullable("string"), lastName: nullable("string"),
          email: nullable("string"), username: nullable("string"), avatarUrl: nullable("string"),
        },
      },
      StaffSummary: {
        type: "object", required: ["id", "status", "createdAt"],
        properties: {
          id: { type: "string", format: "uuid" },
          email: nullable("string"), firstName: nullable("string"), lastName: nullable("string"),
          status: ref("UserStatus"),
          invitedAt: nullable("string", { format: "date-time" }),
          lastLoginAt: nullable("string", { format: "date-time" }),
          deactivatedAt: nullable("string", { format: "date-time" }),
          createdAt: { type: "string", format: "date-time" },
        },
      },
      UserSummary: {
        type: "object", required: ["id", "status", "signIn", "createdAt"],
        properties: {
          id: { type: "string", format: "uuid" },
          firstName: nullable("string"), lastName: nullable("string"),
          email: nullable("string"), username: nullable("string"),
          status: ref("UserStatus"),
          signIn: { type: "array", items: { type: "string", enum: ["google", "password"] } },
          lastLoginAt: nullable("string", { format: "date-time" }),
          createdAt: { type: "string", format: "date-time" },
        },
      },
      AuditEntry: {
        type: "object", required: ["id", "action", "createdAt"],
        properties: {
          id: { type: "string", format: "uuid" },
          action: { type: "string", example: "auth.login" },
          actor: { type: "object", nullable: true, properties: { id: { type: "string" }, name: { type: "string" } } },
          targetType: nullable("string"), targetId: nullable("string"), ip: nullable("string"),
          createdAt: { type: "string", format: "date-time" },
        },
      },
      RegisterInput: fromZod(registerSchema),
      UserLoginInput: fromZod(userLoginSchema),
      StaffLoginInput: fromZod(staffLoginSchema),
      InviteStaffInput: fromZod(inviteStaffSchema),
    },
    responses: {
      BadRequest: ok("Invalid input", ref("ValidationError")),
      Unauthorized: ok("Not signed in, or wrong username or password", ref("Error")),
      Forbidden: ok("Signed in but not allowed, or the request did not come from this site", ref("Error")),
      NotFound: ok("Not found", ref("Error")),
      Conflict: ok("The request conflicts with the current state", ref("Error")),
      TooManyRequests: ok("Rate limit or account lockout", ref("Error")),
      ServiceUnavailable: ok("Database unreachable; try again shortly", ref("Error")),
    },
  },
  paths: {
    "/health": {
      get: { tags: ["Health"], summary: "Is the API up?", security: [], responses: { [HttpStatus.OK]: ok("Up", { type: "object", properties: { status: { type: "string", example: "ok" } } }) } },
    },

    // ── Auth ──────────────────────────────────────────────────────────────────
    "/auth/config": {
      get: {
        tags: ["Auth"], summary: "Which sign-in options are switched on", security: [],
        responses: { [HttpStatus.OK]: ok("Sign-in options", { type: "object", properties: { google: { type: "boolean" } } }) },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Auth"], summary: `Create ${APP.userLabel.toLowerCase()} account (username + password, no email or phone needed)`, security: [],
        requestBody: body(ref("RegisterInput")),
        responses: { [HttpStatus.CREATED]: ok("Account created and signed in (session cookie set)", REDIRECT_TO), ...e("BadRequest", "Forbidden", "Conflict", "TooManyRequests") },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"], summary: `${APP.userLabel} sign-in with username + password`, security: [],
        requestBody: body(ref("UserLoginInput")),
        responses: { [HttpStatus.OK]: ok("Signed in (session cookie set)", REDIRECT_TO), ...e("BadRequest", "Unauthorized", "Forbidden", "TooManyRequests") },
      },
    },
    "/auth/staff/login": {
      post: {
        tags: ["Auth"], summary: "Super Admin sign-in (username or seeded email + password)", security: [],
        description: "Only the Super Admin. Locks for 30 minutes after 5 wrong attempts.",
        requestBody: body(ref("StaffLoginInput")),
        responses: { [HttpStatus.OK]: ok("Signed in (session cookie set)", REDIRECT_TO), ...e("BadRequest", "Unauthorized", "Forbidden", "TooManyRequests") },
      },
    },
    "/auth/google": {
      get: {
        tags: ["Auth"], summary: "Start Google sign-in (browser navigation, not an API call)", security: [],
        description: "Redirects to Google. Open it in the browser rather than with Try it out.",
        responses: { [HttpStatus.FOUND]: { description: "Redirect to Google, or back to /login with an error" }, ...e("TooManyRequests") },
      },
    },
    "/auth/google/callback": {
      get: {
        tags: ["Auth"], summary: "Google returns here (browser navigation only)", security: [],
        description: "Added Admin or Manager → activated → /admin. Unknown Google account → new end user → /app. Super Admin is refused.",
        parameters: [
          { name: "code", in: "query", schema: { type: "string" } },
          { name: "state", in: "query", schema: { type: "string" } },
        ],
        responses: { [HttpStatus.FOUND]: { description: "Redirect to the user's home page, or to /login with an error" } },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"], summary: "Who is signed in", security: SESSION,
        responses: {
          [HttpStatus.OK]: ok("The signed-in user", { type: "object", properties: { user: ref("SessionUser"), idleTimeoutMs: { type: "integer" } } }),
          ...e("Unauthorized"),
        },
      },
    },
    "/auth/logout": {
      post: { tags: ["Auth"], summary: "Sign out of this browser", security: SESSION, responses: { [HttpStatus.NO_CONTENT]: ok("Signed out"), ...e("Forbidden") } },
    },
    "/auth/logout-all": {
      post: { tags: ["Auth"], summary: "Sign out of every browser and device", security: SESSION, responses: { [HttpStatus.NO_CONTENT]: ok("All sessions ended"), ...e("Unauthorized", "Forbidden") } },
    },

    // ── Super Admin: Admins / Admin: Managers ─────────────────────────────────
    ...staffPaths("/super/admins", "Super Admin: Admins", "Admin"),
    ...staffPaths("/admin/managers", "Admin: Managers", "Manager"),

    // ── Admin: Users ──────────────────────────────────────────────────────────
    "/admin/users": {
      get: {
        tags: ["Admin: Users"], summary: `List ${APP.userLabelPlural.toLowerCase()}`, security: SESSION,
        parameters: [
          { name: "q", in: "query", schema: { type: "string", maxLength: 100 }, description: "Search name, email or username" },
          { name: "status", in: "query", schema: { type: "string", enum: [UserStatus.ACTIVE, UserStatus.DEACTIVATED] } },
          { name: "take", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 50 } },
          { name: "cursor", in: "query", schema: { type: "string", format: "uuid" }, description: "nextCursor from the previous page" },
        ],
        responses: {
          [HttpStatus.OK]: ok("One page, newest first", { type: "object", properties: { items: { type: "array", items: ref("UserSummary") }, total: { type: "integer" }, nextCursor: nullable("string") } }),
          ...e("BadRequest", "Unauthorized", "Forbidden"),
        },
      },
    },
    "/admin/users/{id}": {
      get: {
        tags: ["Admin: Users"], summary: "View one person (written to the activity log)", security: SESSION,
        parameters: [ID_PARAM],
        responses: { [HttpStatus.OK]: ok("The user", USER_RESULT), ...e("BadRequest", "Unauthorized", "Forbidden", "NotFound") },
      },
    },
    "/admin/users/{id}/deactivate": {
      post: {
        tags: ["Admin: Users"], summary: "Deactivate (signs them out everywhere)", security: SESSION,
        parameters: [ID_PARAM],
        responses: { [HttpStatus.OK]: ok("Deactivated", USER_RESULT), ...e("BadRequest", "Unauthorized", "Forbidden", "NotFound", "Conflict") },
      },
    },
    "/admin/users/{id}/reactivate": {
      post: {
        tags: ["Admin: Users"], summary: "Reactivate", security: SESSION,
        parameters: [ID_PARAM],
        responses: { [HttpStatus.OK]: ok("Reactivated", USER_RESULT), ...e("BadRequest", "Unauthorized", "Forbidden", "NotFound", "Conflict") },
      },
    },

    // ── Activity log ──────────────────────────────────────────────────────────
    "/activity": {
      get: {
        tags: ["Activity log"], summary: "Read the activity log, newest first", security: SESSION,
        parameters: [
          { name: "take", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 50 } },
          { name: "cursor", in: "query", schema: { type: "string", format: "uuid" }, description: "nextCursor from the previous page" },
          { name: "action", in: "query", schema: { type: "string", maxLength: 60 }, example: "auth.login_failed" },
          { name: "actorId", in: "query", schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          [HttpStatus.OK]: ok("One page", { type: "object", properties: { items: { type: "array", items: ref("AuditEntry") }, nextCursor: nullable("string") } }),
          ...e("BadRequest", "Unauthorized", "Forbidden"),
        },
      },
    },
  },
} as const;
