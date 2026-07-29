# Deploying to Railway

This repo runs as two Railway services (web + worker) sharing one Postgres
database. `railway.json` at the repo root holds the defaults for the **web**
service; the **worker** service overrides them per the steps below.

## 1. Prerequisites

- A Railway account (railway.app) and the repo pushed to a GitHub repository
  you control (Railway deploys from GitHub).
- Local git is already initialized in this repo (`git log` to confirm).
  Push it to GitHub yourself, e.g.:
  ```bash
  git remote add origin <your-github-repo-url>
  git push -u origin main
  ```

## 2. Create the project and database

1. On railway.app: **New Project → Deploy from GitHub repo**, pick this repo.
   Railway creates one service from it — this becomes the **web** service.
2. In the same project, **+ New → Database → Add PostgreSQL**. Railway
   provisions a Postgres instance and exposes a `DATABASE_URL` reference
   variable other services can point to.

## 3. Configure the web service

Settings tab of the service Railway created in step 2:

- **Variables** → add `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
  (references the Postgres service's connection string).
- Leave **Build**/**Deploy** settings as-is — `railway.json` already sets:
  - `preDeployCommand`: `npx prisma migrate deploy` (applies migrations,
    including the `pg_trgm`/tsvector search-index migration, on every deploy)
  - `startCommand`: `npm run start`
  - `healthcheckPath`: `/api/health`
- Deploy. First deploy will run migrations against the fresh database —
  tables will exist but be empty until you seed and run the worker once.

## 4. Add the worker service

1. In the same Railway project: **+ New → GitHub Repo**, select this same
   repo again — this creates a **second** service from the same codebase.
2. In its **Settings** tab:
   - **Variables** → add `DATABASE_URL` = `${{Postgres.DATABASE_URL}}` (same
     reference as the web service).
   - **Deploy → Start Command** → override to `npm run worker:prod`
     (this runs `worker/index.ts` on its own node-cron schedule, polling
     every minute for sources whose `pollIntervalMins` has elapsed).
   - **Deploy → Pre-Deploy Command** → clear it (leave blank) — only the web
     service needs to run migrations; running it twice is harmless but
     redundant.
   - **Deploy → Healthcheck Path** → clear it. The worker has no HTTP server,
     so an HTTP healthcheck will always fail and cause restart loops.
3. Deploy.

## 5. Seed the database (one-time)

Seeding writes Categories/Event Types/Regions/Countries/starter Tags and the
RSS Source list — run it once against the Railway Postgres instance from
your local machine:

```bash
railway run --service <web-service-name> npx prisma db seed
```

(or `railway link` first, then `railway run npx prisma db seed` — either
targets whichever `DATABASE_URL` that service has configured).

## 6. Verify

- Web service logs should show `✓ Ready` and successful health checks.
- Worker service logs should show `[worker] polling N/N due sources...` on
  its first minute tick.
- Visit the web service's public URL (Railway assigns one under
  **Settings → Networking → Generate Domain** if you haven't already) and
  confirm the dashboard stream populates within the first couple of worker
  poll cycles.

## Notes

- `pg_trgm` requires the Postgres role to have `CREATE EXTENSION` privilege.
  Railway's provisioned Postgres role has this by default; if you bring your
  own external Postgres instead, confirm the same before deploying.
- Both services build from the same repo/commit, so redeploying one doesn't
  redeploy the other — keep that in mind if you change worker-only or
  web-only code and only need one service to pick it up.
