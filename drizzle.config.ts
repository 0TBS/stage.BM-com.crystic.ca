import { defineConfig } from "drizzle-kit";

// Generation only ever runs locally, against the schema rather than a live
// database. Migrations are applied by scripts/db-setup.mjs at deploy time,
// under ADMIN_DATABASE_URL.
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.ADMIN_DATABASE_URL ?? process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});
