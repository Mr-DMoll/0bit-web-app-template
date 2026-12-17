# Kiln: 0bit web app template

The starting point for Zero Bit Studio web projects, shipped with the design
of **Kiln**, a fictional demo product. The 0bit bootstrap copies this repo,
names it, and deploys it: the web app to **Vercel**, the API and its
Postgres database to **Railway**. A new project comes with:

- **A live site:** a landing page, sign-in, and a dashboard for each role.
- **Live API docs (Swagger)** at `/api/v1/docs`.
- **[SETUP.md](SETUP.md):** how to clone it and run it on your own machine.

## Who signs in, and how

| Role | Signs in with | Can do | Added by |
|---|---|---|---|
| **Super Admin** | Username + password at `/staff` (not linked anywhere) | Add, deactivate and reactivate Admins; read the activity log. Nothing else. | Seeded once (`pnpm db:seed`) |
| **Admin** | Google | Run the product: Managers, users, content, settings, activity log | The Super Admin |
| **Manager** | Google | An Admin's assistant: view users, prepare content. Cannot publish, change settings or manage the team. | An Admin |
| **User** | Google, or username + password (no email or phone needed) | Their own area at `/app` | Themselves (sign-up) |

"User" is whatever your product calls its end users (learner, customer,
member). Change the label in one place: [`packages/types/src/app.ts`](packages/types/src/app.ts).

Adding an Admin or Manager creates the account straight away; the email is
only a notification. Their first Google sign-in with that address activates
them. Nobody is ever deleted: accounts are deactivated, so the activity log
stays complete.

## What's in the repo

| Path | What it is |
|---|---|
| `apps/web` | Next.js 16 web app: landing, sign-in, `/super`, `/admin`, `/app` |
| `apps/api` | Express API at `/api/v1`, Swagger at `/api/v1/docs` |
| `packages/database` | Prisma schema, migrations, seed |
| `packages/types` | Shared roles, permissions, request schemas, `HttpStatus`, app name |
| `.github/workflows/pipeline.yml` | The one CI/CD pipeline: checks → migrations → deploy API → deploy web → live check |
| `railway.toml`, `apps/web/vercel.json` | How Railway builds the API; Vercel deploys only from the pipeline |

## Start here

1. Run it locally: [SETUP.md](SETUP.md), Part A.
2. Rules for working in the code: [CLAUDE.md](CLAUDE.md).
3. Deploying, if the bootstrap didn't do it for you: [SETUP.md](SETUP.md), Part B.
4. Sharing the development `.env` with a team: [docs/secrets.md](docs/secrets.md).
