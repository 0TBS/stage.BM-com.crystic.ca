"use server";

import { headers } from "next/headers";

import {
  ContactSchema,
  fieldErrorsFrom,
  type ContactField,
} from "@/lib/contact-schema";
import { db, schema } from "@/lib/db";

/**
 * The site's only write path. It runs server-side: the browser posts form data
 * and never holds a database credential (CLAUDE.md §4, §12).
 */
export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
  values?: { name: string; email: string; message: string };
};

/**
 * Best-effort throttle. In-memory, so it resets on deploy and does not span
 * replicas — enough to stop a script hammering a staging form, and not
 * mistakable for real abuse protection when this reaches a production host.
 */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);

  if (hits.size > 1000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }

  return recent.length > MAX_PER_WINDOW;
}

export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
    website: String(formData.get("website") ?? ""),
  };

  const values = { name: raw.name, email: raw.email, message: raw.message };
  const parsed = ContactSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      values,
    };
  }

  // Honeypot: report success without writing anything.
  if (parsed.data.website) {
    return { status: "success", message: "Thanks — we'll be in touch." };
  }

  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (rateLimited(ip)) {
    return {
      status: "error",
      message: "That is a lot of messages at once. Please try again shortly.",
      values,
    };
  }

  try {
    await db.insert(schema.contactSubmissions).values({
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
      userAgent: headerList.get("user-agent")?.slice(0, 500) ?? null,
    });
  } catch (error) {
    // The reason stays in the server log. A visitor gets a plain apology rather
    // than a database error, which would leak schema detail.
    console.error("contact submission failed", error);
    return {
      status: "error",
      message:
        "Something went wrong saving your message. Please try again, or email us directly.",
      values,
    };
  }

  return {
    status: "success",
    message: "Thanks — your message is with us and we'll reply shortly.",
  };
}
