# Deploying to Vercel and Neon

## One-time setup

1. Create a dedicated Vercel project from this GitHub repository. Enable the Vercel Git integration, set `main` as the production branch, and enable Deployment Protection for the Vercel team.
2. In the Vercel Marketplace, install the Neon native integration and create a Neon Postgres project in a nearby region. Connect it to the Vercel project for Production and Preview environments.
3. In the integration's advanced settings, enable **Create a database branch for deployment: Preview**. This injects an isolated pooled `DATABASE_URL` into every preview deployment.
4. Add a long random `CRON_SECRET` to the Vercel **Production** environment. Vercel Cron uses it to authenticate `/api/cron/poll`.
5. Run the initial production migration and seed exactly once with the production Neon connection string:

   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

   The migration installs `pg_trgm` and creates the generated search vector and indexes used by the article search implementation.

## Deployments

`vercel.json` runs `prisma migrate deploy` before the Next.js build. This is safe because every Vercel preview has an isolated Neon branch and Prisma only applies committed migrations. Production runs against the protected Neon primary branch.

- Push a feature branch and open a pull request to get a protected Vercel preview and a matching Neon branch.
- Merge an approved pull request to `main` to deploy production.
- Vercel invokes `/api/cron/poll` at 08:00 UTC each day. Cron only runs on production deployments.

## Required environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Neon Vercel integration | Pooled Postgres connection for the app. |
| `CRON_SECRET` | Vercel Production | Authenticates Vercel Cron requests. |
| `NEON_CI_DATABASE_URL` | GitHub Actions secret | Disposable database used by migration checks. |

Never add connection strings or secrets to Git.

## Operations

- Use `/api/health` to confirm database connectivity.
- Review Vercel function logs after the scheduled run; the cron route records source, article, and item-error totals.
- If a feed fails, its error message and timestamp are stored on the `Source` record and the remaining feeds continue.
- Use Neon point-in-time restore or a new branch for recovery and investigation.
