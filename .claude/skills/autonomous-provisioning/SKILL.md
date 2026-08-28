---
name: autonomous-provisioning
description: The orchestration engine for the factory — runs project creation as a resumable state machine in .factory/state.json with per-stage pending/running/completed/failed/blocked status, idempotent resource provisioning that never duplicates what already exists, and structured failure recovery. Use when creating or provisioning a project end to end, when resuming an interrupted build, or when a multi-stage provisioning run needs tracking or recovery.
---

# Autonomous Provisioning

This skill is the orchestration engine for the Autonomous SaaS Factory.

## Core principle

Never treat project creation as one giant action.

Treat it as a state machine.

Every major operation must have:

- pending
- running
- completed
- failed
- blocked

state.

## Required workflow

This skill is the single entry point for project creation. For the substeps of any phase below, and for how these phases map onto the `CLAUDE.md` §10 checklist, read `reference/build-phases.md`.

Before reading or writing any factory file, resolve the two roots as
`reference/factory-paths.md` describes. `<factory>` is where the templates live
and may be outside the project; `<project>` is the project being built, and is
the only place state is written.

### Phase 1 — Discovery

Determine, asking the first item before anything is inspected:

- **database profile** — `supabase` or `railway`. There is no default; recommend one
  and let the user choose. It decides what Phase 4 provisions.
- project type
- project name
- requirements
- domain
- Figma
- WordPress source if applicable

### Phase 2 — Infrastructure discovery

Inspect connected services.

Determine what already exists.

Never recreate resources that already exist.

### Phase 3 — Plan

Create `<project>/.factory/state.json` from the workflow's
`<factory>/provisioning-plan.json` template.

Create an ordered execution plan. Each stage declares what it depends on and which services it requires; resolve those against `capabilities.json` to set each stage's initial state before anything runs.

### Phase 4 — Provision

Provision required infrastructure.

Order:

1. GitHub
2. Supabase
3. Backblaze B2
4. Railway
5. Cloudflare
6. Figma/design inspection

### Phase 5 — Application

Build:

1. project structure
2. database
3. authentication
4. storage
5. frontend
6. business logic

### Phase 6 — Validation

Run:

1. typecheck
2. lint
3. unit tests
4. integration tests
5. build
6. security checks
7. browser tests

### Phase 7 — Deployment

Deploy to Railway.

Configure Cloudflare.

Verify DNS and HTTPS.

### Phase 8 — Verification

Test the production application.

### Phase 9 — Completion

Only mark the project complete after all required states are complete.

## Failure handling

If a stage fails:

1. Mark it failed.
2. Record the error.
3. Determine whether it is recoverable.
4. Fix the issue if safe.
5. Retry.
6. Do not repeat successful stages unnecessarily.

## Idempotency

Before creating any resource:

- search for an existing resource
- reuse it if it belongs to this project
- never create duplicates

## Production safety

Destructive production operations require explicit approval.
