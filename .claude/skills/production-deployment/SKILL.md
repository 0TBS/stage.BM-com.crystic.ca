---
name: production-deployment
description: The required sequence for shipping to production — diff review, typecheck, lint, tests, build, security checks, migration review, Railway deploy, Cloudflare verification, and browser testing of critical functionality, plus the log/diagnose/fix/redeploy loop. Use when deploying, shipping, releasing, or pushing a change live, and when a deployment fails or needs verification.
---

# Production Deployment

Never deploy untested code.

## Required sequence

1. Git status
2. Review diff
3. Typecheck
4. Lint
5. Tests
6. Build
7. Security checks
8. Database migration review
9. Deploy Railway
10. Wait for healthy deployment
11. Verify Cloudflare
12. Browser-test — launch Chromium as `testing/browser-launch.md` specifies, or every
    HTTPS navigation resets and a healthy deployment reads as a broken one
13. Confirm critical functionality

Step 11 covers edge and DNS. It does **not** cover the origin server's own certificate:
the agent proxy re-terminates TLS, so no tool in this environment sees the real chain.
Verify SSL from Cloudflare's zone status or Railway's domain status, not from the browser.
See `testing/browser-launch.md`.

## Failure

If deployment fails, run the `self-repair` loop. Its capture step is the deployment logs and the deployment identifier; its validate step is a rebuild and redeploy, then verify again.

1. Inspect logs.
2. Diagnose.
3. Fix.
4. Rebuild.
5. Redeploy.
6. Verify again.

## Production safety

Require explicit approval for destructive operations.
