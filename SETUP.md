# Setup: run it locally, and deploy it

Commands are for **PowerShell on Windows** unless marked otherwise; they work
the same in a macOS or Linux terminal.

## Part A — Clone and run it on your machine

You need **Node 22.12 or newer**, **pnpm 9** and **Git**. You do not need to
install Postgres: Prisma runs a local one for you.

```powershell
npm install -g pnpm@9
```

### 1. Clone and install

```powershell
git clone https://github.com/<owner>/<repo>.git
cd <repo>
pnpm install
```

### 2. Create your `.env`

```powershell
Copy-Item .env.example .env
```

On a team that shares an encrypted `.env.enc`, decrypt that instead (see
[docs/secrets.md](docs/secrets.md)) and skip to step 3.

Fill in `.env`. Everything else can stay as it is:

| Setting | What to put |
|---|---|
| `AUTH_SECRET` | 64 random characters: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `SUPER_ADMIN_EMAIL` | Any email, e.g. `superadmin@local.test` |
| `SUPER_ADMIN_USERNAME` | Optional, e.g. `superadmin` (otherwise sign in with the email) |
| `SUPER_ADMIN_PASSWORD` | At least 14 characters |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional locally. Without them the Google button says "not set up yet"; username sign-up still works. See step 6. |

`.env` is git-ignored. Never commit it, and never point it at a live database.

### 3. Start a local database

From `packages/database`:

```powershell
cd packages/database
npx prisma dev --name app --detach
npx prisma dev ls
cd ../..
```

Copy the `DATABASE_URL` it prints into `.env`, **changing `localhost` to
`127.0.0.1`** (Node can try IPv6 and fail otherwise), for example:

```
DATABASE_URL=postgres://postgres:postgres@127.0.0.1:51214/template1?sslmode=disable
```

After a reboot, start it again with `npx prisma dev start app` (from
`packages/database`).

### 4. Create the tables and the Super Admin

```powershell
pnpm db:deploy
pnpm db:seed
```

### 5. Run it

```powershell
pnpm dev
```

| Open | What it is |
|---|---|
| http://localhost:3000 | Landing page |
| http://localhost:3000/login | Sign in or sign up (Google, or username + password) |
| http://localhost:3000/staff | Super Admin sign-in |
| http://localhost:3000/api/v1/docs | API docs (Swagger) |

Try it: sign up at `/login` with a username, then sign in at `/staff` as the
Super Admin. Locally, emails are printed in the terminal instead of sent.

### 6. Google sign-in (needed for Admins and Managers)

Admins and Managers sign in only with Google. In Google Cloud Console →
**Google Auth Platform**:

1. Create a project, then **Branding** (app name, support email) and
   **Audience → External**. Click **Publish app** so any Google account can
   sign in (only name, email and photo are requested, so no review is needed).
2. **Clients → Create client → Web application**:
   - Authorised JavaScript origin: `http://localhost:3000`
   - Authorised redirect URI: `http://localhost:3000/api/v1/auth/google/callback`
3. Put the Client ID and Secret in `.env`, then restart `pnpm dev`.

The same client can also hold your live address (Part B, step 3).

### Checks before you push

```powershell
pnpm build
pnpm lint
pnpm check-types
pnpm test
```

The pipeline runs the same checks; nothing deploys unless they all pass.

### When something goes wrong

| Problem | Fix |
|---|---|
| `Port 3001 is not available` from `prisma dev` | Remove any `PORT=` line from `.env`; the API defaults to 3001. |
| `ECONNREFUSED ::1` / can't reach the database | Use `127.0.0.1`, not `localhost`, in `DATABASE_URL`. Is the database running (`npx prisma dev ls`)? |
| "The service is temporarily unavailable" when signing in | The API can't reach the database: same checks as above. |
| API stops at start with `FATAL: invalid environment configuration` | It lists the setting that is missing or too short (usually `AUTH_SECRET`). |
| Google says `redirect_uri_mismatch` | The redirect URI in Google must match exactly, port 3000, no trailing slash. |
| Locked out of the Super Admin | Wait 30 minutes (5 wrong passwords lock it). |

## Part B — Deploy (Railway web + API, Neon database)

The 0bit bootstrap does all of this for you. Follow it by hand only for a
project made without the bootstrap. Names below use `kiln`; use your
project's name.

**How deploys work:** pushing to `main` runs `.github/workflows/pipeline.yml`.
Every check must pass; then one job applies migrations to Neon, seeds the
Super Admin (first time only), deploys the API, deploys the web app, and
checks the live site answers. The Railway services aren't linked to GitHub,
so only a fully green pipeline deploys. It deploys with a Railway project
token, so it works whoever pushed: teammates need GitHub access only.

### 1. Neon (database)

1. Create a project named `kiln`, region **AWS Europe (Frankfurt)**.
2. From **Connect**, copy two connection strings, exactly as shown:
   - **Pooled** (host contains `-pooler`): the API uses this.
   - **Direct** (pooling off): migrations use this.

### 2. Railway (web + API)

1. **New Project → Empty project**, name it `kiln`.
2. Create two **Empty Services**: `kiln-api` and `kiln-web`. Don't connect the
   GitHub repo to either: the pipeline uploads each green commit.
   (Railway may create them for you from the repo as `@repo/api` and `web`:
   rename them with right-click → Config → Name, and **Disconnect** the repo
   under Settings → Source.)
3. In each service's **Settings** (Railway's config files are deprecated from
   2027, so the commands live here; `apps/*/railway.toml` keep a copy):

   | Setting | `kiln-api` | `kiln-web` |
   |---|---|---|
   | Root Directory | `/` | `/` |
   | Custom Build Command | `pnpm install --frozen-lockfile --prod=false && pnpm turbo run build --filter=@repo/api` | `pnpm install --frozen-lockfile --prod=false && pnpm turbo run build --filter=web` |
   | Custom Start Command | `cd apps/api && NODE_ENV=production node dist/server.js` | `cd apps/web && NODE_ENV=production pnpm exec next start` |
   | Healthcheck Path | `/api/v1/health` | `/` |

   `@repo/api` and `web` are the package names in the code, not the
   Railway names. Then **Networking → Generate Domain** with port **8080**
   on each.
4. **Variables** on `kiln-api`:

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Neon **pooled** string |
   | `AUTH_SECRET` | `${{ secret(64, "abcdef0123456789") }}` (Railway generates it), or `openssl rand -hex 32` |
   | `FRONTEND_URL` | the `kiln-web` address |
   | `TRUST_PROXY` | `1` |
   | `PORT` | `8080` (the domain's port) |
   | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | from Google Cloud |
   | `RESEND_API_KEY`, `SENDER_EMAIL` | optional; blank = no emails |

   **Variables** on `kiln-web`: `API_ORIGIN` = the `kiln-api` address (no
   trailing slash; read at build time) and `PORT` = `8080`.

   Don't add `NODE_ENV` to either: the builds need dev dependencies, and the
   start commands set it.
5. **Project Settings → Tokens → Create** a token for the `production`
   environment (for GitHub, step 4).

### 3. Google Cloud

Add the live web address to the same OAuth client:
- Authorised JavaScript origin: `https://<web-url>`
- Authorised redirect URI: `https://<web-url>/api/v1/auth/google/callback`

### 4. GitHub (pipeline settings)

Repo → **Settings → Environments → `production`** (create it if missing):

| Type | Name | Value |
|---|---|---|
| Secret | `NEON_DIRECT_URL` | Neon **direct** string |
| Secret | `RAILWAY_TOKEN` | Railway project token |
| Secret | `SUPER_ADMIN_EMAIL` | Super Admin email (first deploy) |
| Secret | `SUPER_ADMIN_PASSWORD` | ≥ 14 characters, not your local one (first deploy) |
| Secret | `SUPER_ADMIN_USERNAME` | optional |
| Variable | `RAILWAY_API_SERVICE` | `kiln-api` |
| Variable | `RAILWAY_WEB_SERVICE` | `kiln-web` |
| Variable | `WEB_URL` | the `kiln-web` address |

Or from Git Bash with the GitHub CLI: `bash scripts/setup-github-secrets.sh`.
Set all of them: with none set the deploy is skipped; with only some, it fails
and lists what's missing.

The seed only creates the Super Admin if none exists, so it is safe on every
deploy. After the first sign-in you can delete `SUPER_ADMIN_PASSWORD`.

### 5. Deploy

Push to `main`, or re-run the pipeline from the **Actions** tab. When it's green:

- Site: `https://<web-url>`
- API docs: `https://<web-url>/api/v1/docs`
- Super Admin: `https://<web-url>/staff`
