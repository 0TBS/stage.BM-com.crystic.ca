-- Row Level Security for contact_submissions.
--
-- CLAUDE.md §4 requires every user-accessible table to be evaluated for RLS, and
-- choosing the `railway` profile does not waive it — it moves the responsibility
-- into the application. There is no Supabase Auth JWT here, so the policy is
-- written against the session role the application connects as: bm_app, created
-- by scripts/db-setup.mjs before migrations run.
--
-- FORCE matters. Without it the table owner (the migrating superuser) bypasses
-- every policy, which makes the whole thing decorative the moment anything runs
-- as the owner.

ALTER TABLE "contact_submissions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "contact_submissions" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- The public site inserts and does nothing else. No SELECT policy exists, so a
-- SQL injection that reaches this role still cannot read back what other
-- visitors submitted — the rows are only readable by a superuser session.
DROP POLICY IF EXISTS "contact_submissions_insert_app" ON "contact_submissions";
--> statement-breakpoint
CREATE POLICY "contact_submissions_insert_app"
  ON "contact_submissions"
  FOR INSERT
  TO bm_app
  WITH CHECK (true);
--> statement-breakpoint

-- Least privilege at the grant level too: RLS narrows what a role may touch, it
-- does not grant anything. bm_app gets INSERT on this one table and USAGE on the
-- schema, and no rights on anything else.
REVOKE ALL ON SCHEMA public FROM PUBLIC;
--> statement-breakpoint
GRANT USAGE ON SCHEMA public TO bm_app;
--> statement-breakpoint
GRANT INSERT ON TABLE "contact_submissions" TO bm_app;
