import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

/**
 * The connection string is the privileged credential under the `railway`
 * profile, the way the service-role key is under `supabase` (CLAUDE.md §4). It
 * is read server-side only — this module imports `server-only`, so a client
 * component that reaches for it fails at build time rather than shipping the
 * value to a browser.
 *
 * DATABASE_URL belongs to the least-privileged application role, not to the
 * Postgres superuser. Migrations run separately under ADMIN_DATABASE_URL in
 * scripts/db-setup.mjs, which the running application never sees.
 */
declare global {
  var __bmPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. It is provisioned in the Railway environment; " +
        "see .env.example for the local shape.",
    );
  }

  return new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
}

// Next's dev server re-evaluates modules on every edit; without this the pool
// count climbs until Postgres refuses new connections.
const pool = global.__bmPool ?? createPool();
if (process.env.NODE_ENV !== "production") global.__bmPool = pool;

export const db = drizzle(pool, { schema });
export { schema };
