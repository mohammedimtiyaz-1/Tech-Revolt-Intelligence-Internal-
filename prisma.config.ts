import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

dotenv.config({ path: ".env.local" });
dotenv.config();

// Prisma Client generation does not connect to the database. The placeholder
// keeps `npm ci` usable before a developer has configured local credentials;
// migrations still fail normally until DATABASE_URL is supplied.
const databaseUrl = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/tech_revolt_intelligence";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: databaseUrl,
  },
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
});
