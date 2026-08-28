import { pgTable, text, timestamp, uuid, index } from "drizzle-orm/pg-core";

/**
 * Contact form submissions.
 *
 * The only user-writable table on this site. It is written by the server action
 * behind the contact form and read by nobody in the application — retrieval is a
 * database operation for now, which keeps the app's grants to INSERT only.
 *
 * RLS is enabled and FORCEd on this table in drizzle/0001_rls.sql. Under the
 * `railway` profile there is no Supabase JWT to write a policy against, so the
 * policy is written against the session role the app connects as (CLAUDE.md §4).
 */
export const contactSubmissions = pgTable(
  "contact_submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    message: text("message").notNull(),
    // Recorded for abuse triage only; never shown back to a visitor.
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("contact_submissions_created_at_idx").on(table.createdAt)],
);

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type NewContactSubmission = typeof contactSubmissions.$inferInsert;
