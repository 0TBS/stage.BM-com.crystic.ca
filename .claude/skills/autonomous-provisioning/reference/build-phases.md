# Build Phase Detail

Supporting detail for the `autonomous-provisioning` state machine. This file is **not** a skill and does not trigger on its own — the orchestrator is the single entry point for project creation. Read this when executing a specific phase and you need the substeps.

Phase numbering below matches `autonomous-provisioning`, not `CLAUDE.md` §10. Section 3 of this file reconciles the two.

---

## 1. Phase detail

### Phase 1 — Discovery

Determine, starting with the one question that is always asked:

- **database profile** — `supabase` or `railway`. There is no default; see below. Ask it
  first, because it decides what Phase 4 provisions.
- project name
- project purpose
- users
- major features
- domain
- Figma availability
- authentication requirements
- database requirements
- image requirements
- **domain mode** — a subdomain of an existing zone, or a new domain on its own zone. See `domain-provisioning/domain-decision.md`. Record as `domain.mode`; a request naming a hostname has already answered it. The two differ in autonomy: a subdomain completes end to end, while a new domain waits on a person to register it and point its nameservers at Cloudflare.

Do not ask questions that can be answered by connected tools. The database profile and the domain mode are not among them: no tool can report a decision that has not been made.

**Choosing the database profile. There is no default — this is asked, first.** `service-map.json` declares two authorized profiles. Both use PostgreSQL and both use Backblaze B2 for images; they differ only in who hosts the database and what comes with it.

| | `supabase` | `railway` |
|---|---|---|
| Database | Supabase PostgreSQL | Railway PostgreSQL |
| Auth | Supabase Auth | determined per project, here in Phase 1 |
| RLS | policies enforced via Supabase Auth JWTs | policies written against the session role the app connects as |
| Migrations & types | Supabase tooling | `drizzle-kit` |

Put both to the user at the outset, before any other discovery question is resolved and before a single resource is inspected. It decides what gets provisioned, how migrations and types are produced, and whether authentication comes with the database or has to be assembled — changing it after Phase 4 means re-provisioning, not reconfiguring. That is exactly the "multiple materially different choices exist" case in `CLAUDE.md` §11, so asking here is required rather than permitted.

Ask once. **A request that already names the host has answered it** — "put it on Railway Postgres" or "standard Supabase build" is a decision, not a preference to re-confirm.

**Recommend, then let them choose.** Silence is not the same as a default: state which way the project leans and why, in one line, and wait for the answer.

Points to **`supabase`**:

- the project needs user accounts, an admin panel, or anything else that implies authentication
- Row Level Security is doing real work, tied to a logged-in identity
- the data is ordinary in size: form submissions, blog posts, gallery records, a product catalogue
- migrations and generated types are wanted without assembling that yourself

Points to **`railway`**:

- data volume or query load genuinely outgrows what a Supabase tier gives you
- the project has no authentication requirement at all, or auth is already handled elsewhere
- consolidating data and hosting on one provider is worth losing Auth, RLS-via-JWT, and generated types

**Images are not a factor.** Backblaze B2 holds application images under both profiles. A gallery-heavy or media-heavy site does not lean toward one profile for that reason — B2 absorbs the volume either way, and §3 is unchanged by the choice. What varies is where *data* lives. Say so if the user reaches for it as a reason.

The trap worth naming out loud when you ask: a site with no public login often still needs an admin login so the client can edit content. That is an authentication requirement, and it points at `supabase` even when the site looks simple. `railway` fits a site whose content lives in the repository, or one with no editable content at all.

Under `railway`, authentication is a second discovery decision, because the profile supplies none. Record what was chosen alongside the profile. Whatever it is must be server-side and must keep secrets out of client code.

Record the profile in `state.json` at the end of Phase 1. It is chosen once and not revisited mid-build: changing the database host after Phase 4 means re-provisioning, not reconfiguring.

Choosing `railway` does not waive Row Level Security. Section 4's requirements — migrations, RLS evaluation, schema-synced types — hold under both profiles; only the tooling that satisfies them changes.

### Phase 2 — Infrastructure discovery

Two distinct questions, in order. **Can I act on this service?** then **what already exists there?**

**2a. Capability discovery.** Read `<factory>/service-map.json` for the services this factory depends on and whether each is required — resolving `<factory>` as `factory-paths.md` describes, since under a global install it is not the directory you are building in. For every entry, run the `mcp-discovery` skill and write the result to `<project>/.factory/capabilities.json`.

Resolve the run before going further:

- Any **required** service resolving to `blocked` halts the run here. Mark its stage `blocked`, record the specific access needed, and report. No resource is created — a run that provisions GitHub and Supabase before discovering Cloudflare is unreachable leaves half a project behind and a cleanup problem.
- A service resolving to `degraded` proceeds with the limitation recorded in state, so later phases know what they cannot verify.

**2b. Resource discovery.** For each service that is `available`, inspect what already exists:

- GitHub — does a repository for this project already exist?
- Database — under `supabase`, an existing project in the organization; under `railway`, an existing Postgres service in the Railway project
- Backblaze B2 — an existing bucket?
- Railway — an existing project or service?
- Cloudflare — an existing zone, and does the target hostname already resolve?

Record every identifier found. Anything found here is reused, not recreated. This is what makes Phase 4 idempotent.

Skipping 2a and discovering a missing capability in Phase 4 is the failure this ordering exists to prevent.

### Phase 3 — Plan

`<factory>/provisioning-plan.json` is the **template**: the stages of a workflow, what each depends on, and which services each needs. `<project>/.factory/state.json` is the **instance** for one run. Phase 3 copies the template, then annotates it from Phases 1 and 2:

- resource identifiers discovered in 2b, so Phase 4 skips what already exists
- an initial status per stage, derived from `capabilities.json` as below

Capability discovery is not itself a stage. It runs in Phase 2, before the plan exists, and decides which stages the plan can run at all — a gate cannot be a step in the plan it gates.

**`dependsOn` vs `requires`.** `dependsOn` is ordering: which stages must finish first. `requires` names the services from `service-map.json` that the stage actually calls. The two answer different questions and a stage often has both.

**Profile indirection.** A `requires` entry beginning with `@` names a *role* filled by the profile rather than a fixed service. `@database` resolves through `profiles[chosen].database` — to `supabase` or to `railway`, whichever Phase 1 recorded. There is no default to fall back on, so a run that reaches here without a recorded profile has skipped a question rather than accepted one. Resolve every `@` entry immediately after the profile is known, and record the resolved service names in `state.json` so the rest of the run reads services, not roles.

A service's `profiles` list says which profiles it belongs to. Under the `railway` profile, `supabase` is not consulted at all: its `required: true` applies only within the profiles that list it, so a missing Supabase capability blocks nothing on a Railway-profile run.

Resolve each stage's initial status by looking up every service in its `requires` against `capabilities.json`:

| Any required service is… | Stage starts as |
|---|---|
| `blocked` and `required: true` in the service map | `blocked` — and so is everything downstream |
| `blocked` or absent but `required: false` | `degraded` — it runs, with the limitation recorded |
| `available` | `pending` |

A `degraded` stage still satisfies a dependency. `application` depends on `figma`, but Figma is `required: false`: with no Figma file the stage completes degraded and the build proceeds against the existing design rather than halting. A blocked *required* service halts the run in Phase 2a before any resource is created.

The `phase` field maps each stage onto the phase that executes it, so a plan can be read against this document:

| Stage | Phase |
|---|---|
| `discovery` | 1 |
| `domain`, `github`, `database`, `backblaze`, `railway`, `cloudflare`, `figma` | 4 |
| `application` | 5 |
| `testing` | 6 |
| `deployment` | 7 |
| `verification` | 8 |

Phases 2, 3, and 9 have no stages: two produce the plan and one closes it out.

Stages within a phase are ordered by `dependsOn`, not by their position in the file, and independent stages run concurrently. For the `new-project` workflow that yields seven waves, with `domain`/`figma`/`github` concurrent, then `database`/`backblaze`/`railway`, then `application` alongside `cloudflare`.

### Phase 4 — Provision

In order: GitHub, the database, Backblaze B2, Railway, Cloudflare, then Figma/design inspection.

The database stage provisions whatever `@database` resolved to — a Supabase project under the `supabase` profile, a Railway PostgreSQL service under `railway`. Backblaze B2 is provisioned under both; the profile never changes where images live.

Per resource: search first, reuse if it belongs to this project, create only if absent, then record the identifier in state.

Connect environment variables once the backing resources exist. Secrets go to the Railway environment, never into the repository.

Figma inspection closes this phase because the design system informs Phase 5 but nothing in Phase 4 depends on it. Extract typography, colors, spacing, components, and responsive behavior; do not invent a competing design system when a Figma file exists.

### Phase 5 — Application

Build in this order:

1. **Project structure** — Next.js, TypeScript, component system, application structure, environment configuration
2. **Database** — schema, migrations, indexes, RLS, generated types, using the profile's tooling (Supabase, or `drizzle-kit` under `railway`)
3. **Authentication** — Supabase Auth under `supabase`; under `railway`, whatever discovery recorded. Server-side session handling and protected routes either way
4. **Storage** — authorized upload path to Backblaze B2, metadata rows in the project database
5. **Frontend** — pages and components, server components where appropriate, accessible HTML, responsive layouts
6. **Business logic** — typed server-side data access and APIs

Every schema change is a migration. Every user-accessible table is evaluated for RLS. The privileged database credential never reaches client code — the Supabase service-role key under one profile, the Postgres connection string under the other.

### Phase 6 — Validation

Typecheck, lint, unit tests, integration tests, build, security checks, browser tests.

Browser tests run here against a local or preview build — before deployment, not only after it.

### Phase 7 — Deployment

Deploy to Railway. Configure Cloudflare. Verify DNS resolution and HTTPS.

### Phase 8 — Verification

Re-test against the deployed production application: homepage, authentication, primary user flow, database operations, image upload, image retrieval, critical API endpoints, responsive behavior.

Phase 6 proves the build is sound. Phase 8 proves the deployment is. Neither substitutes for the other.

### Phase 9 — Completion

Mark complete only when every stage is `completed`. Report what was built, infrastructure created, domain, deployment, tests performed, remaining warnings, and anything requiring human action.

---

## 2. Blocked vs failed

A stage is `blocked`, not `failed`, when the capability required to run it is absent — no credential, no connector, no authorization. Blocked stages are not retried; they are reported with the specific access needed. Phase 2a determines this from `<project>/.factory/capabilities.json` before anything is provisioned.

A stage is `failed` when it ran and did not succeed. Failed stages are diagnosed, fixed if safe, and retried without repeating completed stages.

The distinction matters because the remedies differ: a failure is yours to fix, a block needs a human to grant access. Retrying a blocked stage burns cycles and never converges.

See `docs/audit.md` for the capability gaps known at last audit, which will currently produce `blocked` stages for Backblaze B2 and Cloudflare.

## The `.factory` files

| File | Written by | Committed |
|---|---|---|
| `service-map.json` | authored by hand | yes — it is configuration |
| `provisioning-plan.json` | authored by hand — the `new-project` workflow | yes — it is the stage template |
| `attach-domain-plan.json` | authored by hand — the `/domain` workflow | yes — same |
| `capabilities.json` | Phase 2a, per run | no — environment-specific and perishable |
| `state.json` | Phase 3, updated throughout | no — run state |

`capabilities.json` reflects one session's tool surface and credentials. Committing it would let a stale snapshot answer a question that must be asked fresh each run.

---

## 3. Reconciliation with `CLAUDE.md` §10

`CLAUDE.md` §10 is the authoritative 22-step checklist of *what must happen*. The state machine is *how it is executed and tracked*. The mapping:

| §10 steps | Phase |
|---|---|
| 1–4 | Phase 1 |
| — | Phase 2 (discovery of existing resources; implied by §9's no-duplicates rule, generalized to all services) |
| — | Phase 3 (planning and state) |
| 5, 8–12 | Phase 4 |
| 13 | Phase 4, final step |
| 6–7, 14–17 | Phase 5 |
| 18 | Phase 6 |
| 19 | Phase 7 |
| 20–22 | Phase 8, looping on failure |

Two points where the checklist and the state machine differ, and how to read them:

**Scaffold timing.** §10 places Next.js and TypeScript initialization at steps 6–7, before the remaining infrastructure. The state machine places scaffolding at Phase 5.1, after provisioning. Either satisfies §10 — the checklist is an inventory of required work, not a strict sequence. Scaffolding early is often preferable because Railway needs deployable repository content, so run Phase 5.1 early when convenient; it does not violate the standard.

**Figma inspection.** §10 step 13 places it after environment variables and before the build. Phase 4's final step is the same position. No conflict.

Where this file and `CLAUDE.md` genuinely disagree, `CLAUDE.md` wins.
