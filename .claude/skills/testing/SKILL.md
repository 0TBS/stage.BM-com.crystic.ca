---
name: testing
description: The verification standard a feature must pass before it is considered complete — TypeScript, lint, unit and integration tests, build, security checks, and browser tests of real user flows, plus the diagnose/fix/retest loop for failures. Use before calling any feature or project done, after a deployment, or when verifying that a change actually works.
---

# Testing

A feature is not complete until it has been tested.

## Required

Run:

1. TypeScript
2. Lint
3. Unit tests
4. Integration tests
5. Build
6. Security checks
7. Browser tests

## Browser testing

Read `browser-launch.md` before the first browser test of a session. Chromium in this
environment cannot load any HTTPS page unless launched with the argument documented
there; without it every check below fails with `net::ERR_CONNECTION_RESET`, which reads
as a broken site rather than a broken browser. That file also records what a browser test
here cannot establish — the origin server's own certificate — and where to verify it
instead.

Test actual user behavior.

Examples:

- visit homepage
- navigate
- create account
- sign in
- create data
- upload image
- retrieve image
- update data
- sign out
- sign back in
- verify persistence

## Failure

If a test fails, run the `self-repair` loop: capture, diagnose, make the smallest safe fix, revalidate the failed test, regression test, continue.

Do not stop at reporting the error when a safe fix is available.
