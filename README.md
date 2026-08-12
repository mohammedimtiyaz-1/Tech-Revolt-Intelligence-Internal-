# Tech Revolt Intelligence

An internal Next.js dashboard that ingests technology intelligence from RSS and government feeds, enriches it with a technology taxonomy, and stores it in PostgreSQL for search and review.

## Architecture

- **Vercel** hosts the Next.js application and invokes the production ingestion route daily at 08:00 UTC.
- **Neon Postgres** stores articles and taxonomy data. Vercel preview deployments receive isolated Neon database branches.
- **Prisma** owns the database schema and migrations. `pg_trgm` enables fuzzy article and tag search.

## Local development

1. Copy `.env.example` to `.env.local` and set a development Neon `DATABASE_URL`.
2. Install dependencies with `npm ci`.
3. Apply migrations and seed taxonomy data:

   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

4. Start the app with `npm run dev`.

To ingest feeds manually, run `npm run worker:once`.

## Deployment

Deployment instructions, required Vercel/Neon configuration, and operational procedures are in [DEPLOY.md](./DEPLOY.md).
