import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { nav, services, site } from "@/content/site";

describe("site content", () => {
  it("has a page file behind every navigation link", () => {
    for (const item of nav) {
      const route = item.href === "/" ? "app/page.tsx" : `app${item.href}/page.tsx`;
      expect(existsSync(join(process.cwd(), route)), route).toBe(true);
    }
  });

  it("links to each destination only once", () => {
    const hrefs = nav.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("gives every service a unique slug", () => {
    const slugs = services.map((service) => service.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("keeps placeholder contact details on example.com", () => {
    // Staging must not carry BM's real contact details, and example.com is
    // reserved by RFC 2606 precisely so a placeholder cannot reach anyone.
    expect(site.email.endsWith("@example.com")).toBe(true);
  });

  it("uses a reserved placeholder phone number", () => {
    expect(site.phone).toMatch(/555/);
  });
});
