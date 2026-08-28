import { expect, test } from "@playwright/test";

// A submission only reaches the database when one is configured. Against a
// deployed host it always is; locally it depends on npm run db:local.
const hasDatabase = Boolean(process.env.DATABASE_URL || process.env.BASE_URL);

test.describe("staging protections", () => {
  test("every response carries a noindex header", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
  });

  test("robots.txt disallows every agent", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(body).toContain("User-Agent: *");
    expect(body).toContain("Disallow: /");
  });

  test("the staging banner is visible on the page itself", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Staging", { exact: true })).toBeVisible();
    await expect(page.getByText(/placeholder content/i).first()).toBeVisible();
  });

  test("security headers are set", async ({ page }) => {
    const response = await page.goto("/");
    const headers = response?.headers() ?? {};
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["content-security-policy"]).toContain("frame-ancestors");
  });
});

test.describe("pages", () => {
  test("the home page renders its hero", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: /holds up/i }),
    ).toBeVisible();
  });

  test("primary navigation reaches every page", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });

    await nav.getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await nav.getByRole("link", { name: "Services" }).click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await nav.getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("an unknown path renders the 404 page", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page.getByText(/not part of the preview/i)).toBeVisible();
  });

  test("each page has exactly one h1", async ({ page }) => {
    for (const path of ["/", "/about", "/services", "/contact"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    }
  });

  test("the layout does not scroll sideways on a narrow screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

test.describe("contact form", () => {
  test("rejects an invalid submission and says why", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Name").fill("A");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByLabel("Message").fill("short");
    await page.getByRole("button", { name: "Send message" }).click();

    // Scoped by text: Next injects its own role="alert" route announcer, so a
    // bare getByRole("alert") is ambiguous once a client navigation has run.
    await expect(
      page.getByRole("alert").filter({ hasText: /check the highlighted/i }),
    ).toBeVisible();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(
      page.getByText("Please enter a valid email address."),
    ).toBeVisible();
  });

  test("keeps what was typed when validation fails", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Name").fill("Placeholder Person");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByLabel("Message").fill("A message long enough to be valid.");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByLabel("Name")).toHaveValue("Placeholder Person");
    await expect(page.getByLabel("Message")).toHaveValue(
      "A message long enough to be valid.",
    );
  });

  test.skip(!hasDatabase, "no database configured");
  test("accepts a valid submission", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Name").fill("Playwright Check");
    await page.getByLabel("Email").fill("playwright.check@example.com");
    await page
      .getByLabel("Message")
      .fill("Submitted by the end-to-end suite to prove the write path works.");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByRole("status")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Message sent")).toBeVisible();
  });
});
