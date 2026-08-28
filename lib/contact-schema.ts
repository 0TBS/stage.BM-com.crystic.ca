import { z } from "zod";

/**
 * Validation for the contact form.
 *
 * Kept out of the server action so it can be unit-tested directly: the action
 * imports the database client, which imports `server-only`, and a test that has
 * to stand up a database to check that a name is too short is testing the wrong
 * thing.
 */
export const ContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z
    .string()
    .trim()
    .max(160)
    .pipe(z.email("Please enter a valid email address.")),
  message: z
    .string()
    .trim()
    .min(10, "Please write a little more so we can help.")
    .max(2000, "Please keep this under 2000 characters."),
  // Not shown to people, and browsers do not fill it. Anything that arrives
  // with it set is a bot, and is accepted silently rather than told why.
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof ContactSchema>;
export type ContactField = "name" | "email" | "message";

/** First error per field, in the shape the form renders. */
export function fieldErrorsFrom(
  error: z.ZodError<unknown>,
): Partial<Record<ContactField, string>> {
  const fieldErrors: Partial<Record<ContactField, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (field === "name" || field === "email" || field === "message") {
      fieldErrors[field] ??= issue.message;
    }
  }
  return fieldErrors;
}
