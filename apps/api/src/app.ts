import express, { type Express, type Router } from "express";
import swaggerUi from "swagger-ui-express";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import env from "./config/env.config.js";
import { globalErrorHandler } from "./middleware/error.middleware.js";
import { globalLimiter, noStore, requireSameOrigin } from "./middleware/security.middleware.js";
import { loadSession } from "./middleware/auth.middleware.js";
import authRoutes from "./modules/identity/auth.routes.js";
import { staffRoutes } from "./modules/identity/staff.routes.js";
import usersRoutes from "./modules/identity/users.routes.js";
import activityRoutes from "./modules/audit/activity.routes.js";
import { openApiSpec } from "./docs/openapi.js";
import { APP, AuditAction, HttpStatus, PERMISSIONS, Role } from "@repo/types";

export const API = "/api/v1";

/** Every router and where it is mounted. test/openapi.test.ts checks each route is in the OpenAPI spec. */
export const ROUTE_MOUNTS: { prefix: string; router: Router }[] = [
  { prefix: `${API}/auth`, router: authRoutes },
  // Super Admin → Admins
  { prefix: `${API}/super/admins`, router: staffRoutes({
    role: Role.ADMIN, label: "Admin", permission: PERMISSIONS.ADMIN_MANAGE,
    audit: { invited: AuditAction.ADMIN_INVITED, resent: AuditAction.ADMIN_INVITE_RESENT, deactivated: AuditAction.ADMIN_DEACTIVATED, reactivated: AuditAction.ADMIN_REACTIVATED },
  }) },
  // Admin → Managers
  { prefix: `${API}/admin/managers`, router: staffRoutes({
    role: Role.MANAGER, label: "Manager", permission: PERMISSIONS.MANAGER_MANAGE,
    audit: { invited: AuditAction.MANAGER_INVITED, resent: AuditAction.MANAGER_INVITE_RESENT, deactivated: AuditAction.MANAGER_DEACTIVATED, reactivated: AuditAction.MANAGER_REACTIVATED },
  }) },
  // Admin / Manager → end users
  { prefix: `${API}/admin/users`, router: usersRoutes },
  { prefix: `${API}/activity`, router: activityRoutes },
];

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  // Needed for correct client IPs (rate limits, audit) behind the hosting proxy (Railway: TRUST_PROXY=1).
  const tp = env.TRUST_PROXY;
  app.set("trust proxy", /^\d+$/.test(tp) ? Number(tp) : tp === "true" ? true : tp);

  // JSON API only: no CORS. The browser reaches us same-origin via the web app's /api rewrite.
  app.use(helmet({ crossOriginResourcePolicy: { policy: "same-origin" } }));
  if (!env.isTest) {
    // Log the path only: query strings can carry OAuth codes.
    morgan.token("path", (req) => (req as express.Request).originalUrl.split("?")[0]);
    app.use(morgan(":method :path :status :response-time ms"));
  }
  app.use(globalLimiter);
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  app.use(requireSameOrigin);
  app.use(loadSession);

  app.get(`${API}/health`, (_req, res) => { res.json({ status: "ok" }); });
  for (const { prefix, router } of ROUTE_MOUNTS) app.use(prefix, noStore, router);

  // API documentation (Swagger UI). Describes endpoints only; every endpoint
  // still enforces its own session and permission checks.
  app.get(`${API}/openapi.json`, (_req, res) => { res.json(openApiSpec); });
  // The page is served at /api/v1/docs (no trailing slash: the web app strips
  // it), with <base> so its scripts load from /api/v1/docs/<file>.
  const docsOptions = {
    customSiteTitle: `${APP.name} API`,
    swaggerOptions: { docExpansion: "list", displayRequestDuration: true, tryItOutEnabled: false },
  };
  const docsHtml = swaggerUi.generateHTML(openApiSpec, docsOptions)
    .replace("<head>", `<head>\n  <base href="${API}/docs/">`);
  app.get(`${API}/docs`, (_req, res) => { res.type("html").send(docsHtml); });
  app.use(`${API}/docs`, swaggerUi.serveFiles(openApiSpec, docsOptions));

  app.use((_req, res) => { res.status(HttpStatus.NOT_FOUND).json({ status: "fail", message: "Not found" }); });
  app.use(globalErrorHandler);
  return app;
}
