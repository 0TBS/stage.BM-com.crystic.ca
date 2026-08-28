/**
 * Database setup, run at deploy time before the server starts.
 *
 *   1. ensure the least-privileged application role exists
 *   2. apply migrations
 *   3. seed obviously fake staging data, once
 *   4. prove the application role can insert and cannot read
 *
 * Runs under ADMIN_DATABASE_URL (the Postgres superuser). The application itself
 * never holds that credential — it connects as bm_app through DATABASE_URL. Two
 * roles rather than one is what makes the RLS policy in drizzle/0001_rls.sql
 * mean anything: a policy the connecting role can bypass is decoration.
 *
 * Idempotent by construction, because Railway runs it on every deploy.
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const { Client, Pool } = pg;

const ADMIN_URL = process.env.ADMIN_DATABASE_URL;
const APP_ROLE = process.env.APP_DB_USER ?? "bm_app";
const APP_PASSWORD = process.env.APP_DB_PASSWORD;

function fail(message) {
  console.error(`db-setup: ${message}`);
  process.exit(1);
}

if (!ADMIN_URL) fail("ADMIN_DATABASE_URL is not set.");
if (!APP_PASSWORD) fail("APP_DB_PASSWORD is not set.");
if (!/^[a-z_][a-z0-9_]*$/.test(APP_ROLE)) {
  fail(`APP_DB_USER ${JSON.stringify(APP_ROLE)} is not a plain identifier.`);
}

const admin = new Client({ connectionString: ADMIN_URL });
await admin.connect();

try {
  // 1. The role. CREATE ROLE takes no bind parameters, so the password is
  //    quoted as a SQL literal here. It comes from the Railway environment and
  //    never appears in a migration file or in the repository. The role name was
  //    validated as a plain identifier above.
  const existing = await admin.query(
    "SELECT 1 FROM pg_roles WHERE rolname = $1",
    [APP_ROLE],
  );
  const passwordLiteral = `'${APP_PASSWORD.replace(/'/g, "''")}'`;
  const verb = existing.rowCount ? "ALTER" : "CREATE";
  await admin.query(
    `${verb} ROLE "${APP_ROLE}" LOGIN PASSWORD ${passwordLiteral}`,
  );
  console.log(
    `db-setup: role ${APP_ROLE} ${verb === "CREATE" ? "created" : "password reset"}`,
  );

  // 2. Migrations, as the owner.
  const migrationPool = new Pool({ connectionString: ADMIN_URL, max: 1 });
  try {
    await migrate(drizzle(migrationPool), { migrationsFolder: "drizzle" });
    console.log("db-setup: migrations applied");
  } finally {
    await migrationPool.end();
  }

  // 3. Staging seed. Obviously fake, and only when the table is empty, so a
  //    redeploy never duplicates it and a real review submission is never
  //    joined by seed rows afterwards.
  const { rows } = await admin.query(
    "SELECT count(*)::int AS count FROM contact_submissions",
  );

  if (rows[0].count === 0) {
    await admin.query(
      `INSERT INTO contact_submissions (name, email, message) VALUES
         ($1, $2, $3), ($4, $5, $6)`,
      [
        "Placeholder Person",
        "placeholder.person@example.com",
        "SAMPLE DATA — this row was seeded by the staging build and is not a real enquiry.",
        "Sample Visitor",
        "sample.visitor@example.com",
        "SAMPLE DATA — placeholder enquiry used to prove the contact form writes to the database.",
      ],
    );
    console.log("db-setup: seeded 2 sample rows");
  } else {
    console.log(`db-setup: ${rows[0].count} rows present, seed skipped`);
  }
} finally {
  await admin.end();
}

// 4. Prove the grants and the policy from the application role's own session.
//    The insert is rolled back, so the check leaves nothing behind.
const appUrl = process.env.DATABASE_URL;
if (appUrl) {
  const app = new Client({ connectionString: appUrl });
  await app.connect();
  try {
    await app.query("BEGIN");
    await app.query(
      "INSERT INTO contact_submissions (name, email, message) VALUES ($1, $2, $3)",
      ["db-setup probe", "probe@example.com", "rolled back"],
    );
    await app.query("ROLLBACK");
    console.log("db-setup: app role INSERT verified");

    let readable = false;
    try {
      await app.query("SELECT id FROM contact_submissions LIMIT 1");
      readable = true;
    } catch {
      // Expected: no SELECT grant, and no SELECT policy behind it.
    }
    if (readable) {
      fail(
        "app role can SELECT from contact_submissions; it should hold INSERT only.",
      );
    }
    console.log("db-setup: app role SELECT correctly refused");
  } finally {
    await app.end();
  }
}

console.log("db-setup: complete");
