import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests run against a production build, not the dev server: Phase 6 of
 * the build is meant to prove what will actually be deployed.
 *
 * BASE_URL points them at a deployed host instead, which is how the same specs
 * serve as the Phase 8 verification against stage.bm-com.crystic.ca.
 */
const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:3100";
const isLocal = !process.env.BASE_URL;

/**
 * Browser launch settings for this execution environment, per
 * .claude/skills/testing/browser-launch.md:
 *
 * - executablePath pins the Chromium that is already installed. The Playwright
 *   package expects a newer build; `playwright install` is not run here.
 * - --ssl-version-max=tls1.2 avoids the TLS 1.3 ECH GREASE extension, which the
 *   outbound proxy drops, turning every https:// navigation into
 *   ERR_CONNECTION_RESET.
 * - Chromium ignores the proxy environment variables, so HTTPS_PROXY is passed
 *   explicitly — bypassed for the local server, which is not proxied.
 *
 * ignoreHTTPSErrors is deliberately not set: certificate checking stays on.
 */
const launchOptions = {
  executablePath: "/opt/pw-browsers/chromium",
  args: ["--no-sandbox", "--ssl-version-max=tls1.2"],
};

const proxy =
  !isLocal && process.env.HTTPS_PROXY
    ? { server: process.env.HTTPS_PROXY, bypass: "127.0.0.1,localhost" }
    : undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "line" : [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions,
    ...(proxy ? { proxy } : {}),
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: isLocal
    ? {
        command: "npm run start -- --port 3100",
        url: "http://127.0.0.1:3100",
        reuseExistingServer: true,
        timeout: 120_000,
      }
    : undefined,
});
