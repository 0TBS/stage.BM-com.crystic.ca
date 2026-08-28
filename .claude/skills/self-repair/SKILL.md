---
name: self-repair
description: The recovery loop for a failed test, build, deployment, or browser verification — capture the command, error, and logs, diagnose the root cause across code, dependency, environment, database, storage, DNS, deployment, auth, or configuration, make the smallest safe fix, revalidate, regression test, and resume the state machine. Use whenever an automated check fails, a deploy breaks, or a provisioning stage needs recovery.
---

# Self Repair

This is the canonical failure loop for the factory. `CLAUDE.md` section 14, the `testing` skill, and the `production-deployment` skill all defer to it; where they add steps, those steps are specific to their context and run inside this loop, not instead of it.

It applies to a stage that ran and did not succeed. A stage that could not run at all — no credential, no connector, no authorization — is `blocked`, not `failed`: there is nothing here to repair, and retrying never converges. See `autonomous-provisioning/reference/build-phases.md`.

When an automated test, build, deployment, or browser verification fails:

## 1. Capture

Record:

- command
- error
- logs
- affected component
- deployment identifier

## 2. Diagnose

Determine whether the issue is:

- code
- dependency
- environment
- database
- storage
- DNS
- deployment
- authentication
- configuration

## 3. Repair

Make the smallest safe change that resolves the root cause.

## 4. Validate

Repeat the failed test.

## 5. Regression test

Run related tests.

## 6. Continue

Return to the provisioning state machine.

Do not ask the user to fix an issue that can safely be fixed autonomously.
