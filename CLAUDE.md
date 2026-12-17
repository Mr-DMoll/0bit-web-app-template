# CLAUDE.md

Shared context for Claude Code and every developer on this project. Read it
before changing code. Where this file and the code disagree, ask before
"fixing" either.

> This project started from the **0bit web app template**. Replace this
> section with what the product is, who the client is, and what is in and out
> of scope. Keep the rules below unless the project has a reason not to.

## 1. Product

TODO: one paragraph on what the product does and for whom.

- What end users are called: set `APP.userLabel` in `packages/types/src/app.ts`.
- Product name and tagline: `APP.name`, `APP.tagline` in the same file.
- The template ships with the design of **Kiln**, a fictional demo product (see §3a). Replace its copy and sample data; keep or restyle the design system.

## 2. Roles

| Role | Signs in with | Permissions (`packages/types/src/roles.ts`) |
|---|---|---|
| `SUPER_ADMIN` | Username (or seeded email) + password at `/staff`, never Google | `admin.manage`, `activity.view`. Nothing else. |
| `ADMIN` | Google; verified email must match the one the Super Admin added | `manager.manage`, `user.view`, `user.manage`, `settings.edit`, `activity.view`, `content.*` |
| `MANAGER` | Google; added by an Admin | `user.view`, `content.create`, `content.edit` (a subset of Admin, enforced by a test) |
| `USER` | Google, or username + password (no email or phone needed) | `own_profile.edit` |

Rules:
- Only the Super Admin adds Admins. Only Admins add Managers. End users sign themselves up.
- Adding an Admin or Manager creates the account at once (`INVITED`); the email is only a notification; the first Google sign-in activates it (`ACTIVE`). No expiry.
- An unknown Google account becomes a new `USER`. The Super Admin can never use Google.
- **Accounts are deactivated, never deleted.** Deactivating ends all their sessions at once.
- Add a project's own permissions to `permissions.ts`, grant them in `roles.ts`, and check them with `requirePermission(...)` on the route.

## 3. Architecture

| Area | What's in the repo |
|---|---|
| Monorepo | Turborepo + pnpm 9; Node ≥ 22.12 |
| Web | Next.js 16 (App Router), React 19, plain CSS with light/dark tokens (`apps/web/app/globals.css`), port 3000 |
| API | Express 4 + TypeScript (strict) + Zod 4, port 3001, base path `/api/v1` |
| Database | PostgreSQL via Prisma 7, checked-in migrations (`packages/database`) |
| Shared | `packages/types`: roles, permissions, Zod request schemas, response types, `HttpStatus`, `APP` |
| Tests | Vitest + Supertest (`apps/api/test`), no database needed |
| API docs | Swagger UI at `/api/v1/docs`, spec at `/api/v1/openapi.json` |
| Hosting | Either Render (`render.yaml`) + Neon, or Railway (API, `apps/api/railway.toml`) + Vercel (web). One pipeline: `.github/workflows/pipeline.yml`; each deploy job skips itself when its host is not set up. Older deployments' `JWT_SECRET` and `NEXT_PUBLIC_API_URL` are still accepted for `AUTH_SECRET` and `API_ORIGIN`. |

Layout of the web app:
- `/` landing, `/login` sign-in and sign-up, `/staff` Super Admin sign-in.
- `/super` Super Admin, `/admin` Admins and Managers (sidebar filtered by permission), `/app` end users.
- Sidebar sections come from `apps/web/src/config/nav.ts`, each keyed by one permission. A new section is config plus a component.

Layout of the API: modules under `apps/api/src/modules/<module>/`. Each module
owns its tables; other modules use its service, never its tables directly.

## 3a. Design (Kiln demo)

| What | Where |
|---|---|
| Colours (light and dark), spacing, components | `apps/web/app/globals.css`: tokens at the top; dark mode swaps tokens only |
| Fonts (Instrument Serif, Inter Tight, JetBrains Mono) | `apps/web/app/layout.tsx` via `next/font`: downloaded at build time and served from the site, so the CSP stays `font-src 'self'` |
| Logo | `BrandMark` in `apps/web/src/components/Brand.tsx` |
| Landing page copy | `apps/web/src/content/landing.ts` (sections in `app/page.tsx`, `k-` classes in the CSS) |
| Admin overview | `AdminOverview` with **sample data** from `apps/web/src/content/dashboard-demo.ts`; replace with real numbers from the API |
| Super Admin overview | real counts from `/super/admins/overview` |

To rebrand: change the tokens, fonts, `BrandMark`, `APP` and the two content files. Light is the default; dark only when the user picks it.

## 4. Security model (do not weaken without a reason written here)

- **One origin.** The browser only talks to the web app; Next.js forwards `/api/v1/*` to the API (`API_ORIGIN`). No CORS.
- **Server-side sessions.** A random token in an httpOnly, SameSite=Lax cookie (`__Host-app_session` in production); only its SHA-256 is stored. Idle and absolute timeouts per role in `apps/api/src/config/security.config.ts`. Nothing about the user in browser storage (only the theme).
- **CSRF.** Every non-GET request must carry this site's `Origin`.
- **Google sign-in** uses state, nonce and PKCE; the session cookie is set on the callback. No token ever appears in a URL.
- **Brute force.** Per-IP rate limits plus per-account lockout. Constant-time password checks. Super Admin password ≥ 14 characters.
- **Authorisation.** One `can(actor, permission)` in `modules/identity/permission.service.ts`; routes use `requirePermission`. Pages are also guarded server-side in each area's layout.
- **Audit.** `AuditLog` and `DomainEvent` are append-only (database triggers in the first migration). Every staff action, every sign-in and every view of one person's record is logged.
- **Secrets** live in environment variables only. Never commit `.env`. A team shares its development `.env` encrypted (`docs/secrets.md`). Production secrets live only in Render and GitHub.
- **Never point a local `.env` at a live database.**

## 5. Rules for working in this repo

- **Every schema change goes through a migration** (`pnpm db:migrate` on your local database). Conventions: UUID ids, `timestamptz`, no hard deletes of business data.
- **Every endpoint is documented in Swagger** (`apps/api/src/docs/openapi.ts`). `test/openapi.test.ts` fails if a served route is missing from the spec, or the spec lists one that doesn't exist.
- **HTTP status codes by name only:** `HttpStatus.*` from `packages/types/src/http.ts`, never `404`. `test/http-status-names.test.ts` enforces it.
- Request bodies are validated with Zod schemas from `packages/types`, shared by the web app and the API.
- Errors: throw `AppError(message, HttpStatus.X, code)`. Only `AppError` messages reach users; any other error becomes a generic "unexpected error".
- **Run `pnpm build` before pushing,** not just type checks: it is what CI and Render run.
- `packages/types` compiles itself on `pnpm install` (its `prepare` script), so a host that only runs the web app's `next build` (Vercel with root `apps/web`) still finds `@repo/types`. Keep that script.
- Use `TODO(decision): <question>` for anything waiting on a client decision; don't guess.
- Don't store real personal data in seeds, fixtures or logs.

## 6. Commands (repo root)

```
pnpm install
pnpm dev               # web + api
pnpm build             # build everything, run before pushing
pnpm lint              # zero warnings allowed
pnpm check-types
pnpm test
pnpm audit:prod        # dependency audit as CI runs it (allowlist: scripts/audit-allowlist.json)
pnpm db:migrate        # create a migration (local database only)
pnpm db:deploy         # apply migrations
pnpm db:seed           # create the Super Admin once (SUPER_ADMIN_EMAIL / _PASSWORD)
```

Running it locally from a fresh clone: [SETUP.md](SETUP.md).

## 7. Known limits of the template

- Username-only users have no email, so there is no self-service password reset. Add an Admin "reset password" action if a project needs one.
- Admins and Managers sign in with Google only. A project that needs staff passwords must add a set-password flow (a one-time link) rather than letting staff choose passwords at invite time.
- The Admin overview shows sample Kiln data (`src/content/dashboard-demo.ts`), and the "Content" section is a placeholder. Replace both with the project's own screens.
- Free Render services sleep after ~15 minutes idle; the first visit after that is slow.
