import pg from "pg";
import { afterAll, describe, expect, it } from "vitest";

/**
 * Integration tests for the database contract: the migration ran, RLS is on,
 * and the application role can insert and nothing else.
 *
 * These need a real Postgres. `npm run db:test` starts a throwaway local
 * cluster, applies scripts/db-setup.mjs against it and runs this file. Without
 * ADMIN_DATABASE_URL the suite skips rather than fails, so `npm test` stays
 * runnable on a machine with no database.
 */
const adminUrl = process.env.ADMIN_DATABASE_URL;
const appUrl = process.env.DATABASE_URL;
const clients: pg.Client[] = [];

async function connect(connectionString: string) {
  const client = new pg.Client({ connectionString });
  await client.connect();
  clients.push(client);
  return client;
}

afterAll(async () => {
  await Promise.all(clients.map((client) => client.end()));
});

describe.skipIf(!adminUrl || !appUrl)("database", () => {
  it("has applied the migrations", async () => {
    const admin = await connect(adminUrl!);
    const { rows } = await admin.query(
      "SELECT to_regclass('public.contact_submissions') AS table",
    );
    expect(rows[0].table).toBe("contact_submissions");
  });

  it("has row level security enabled and forced", async () => {
    const admin = await connect(adminUrl!);
    const { rows } = await admin.query(
      "SELECT relrowsecurity, relforcerowsecurity FROM pg_class WHERE relname = 'contact_submissions'",
    );
    expect(rows[0].relrowsecurity).toBe(true);
    expect(rows[0].relforcerowsecurity).toBe(true);
  });

  it("carries exactly one policy, for INSERT", async () => {
    const admin = await connect(adminUrl!);
    const { rows } = await admin.query(
      "SELECT policyname, cmd FROM pg_policies WHERE tablename = 'contact_submissions'",
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].cmd).toBe("INSERT");
  });

  it("lets the application role insert", async () => {
    const app = await connect(appUrl!);
    await app.query("BEGIN");
    await expect(
      app.query(
        "INSERT INTO contact_submissions (name, email, message) VALUES ($1, $2, $3)",
        ["Integration Test", "integration@example.com", "Written by a test."],
      ),
    ).resolves.toBeDefined();
    await app.query("ROLLBACK");
  });

  it("refuses to let the application role read submissions back", async () => {
    const app = await connect(appUrl!);
    await expect(
      app.query("SELECT id FROM contact_submissions LIMIT 1"),
    ).rejects.toThrow();
  });

  it("refuses to let the application role delete submissions", async () => {
    const app = await connect(appUrl!);
    await expect(
      app.query("DELETE FROM contact_submissions"),
    ).rejects.toThrow();
  });

  it("holds only obviously fake seed rows", async () => {
    const admin = await connect(adminUrl!);
    const { rows } = await admin.query(
      "SELECT email FROM contact_submissions",
    );
    for (const row of rows) {
      expect(row.email).toMatch(/@example\.com$/);
    }
  });
});
