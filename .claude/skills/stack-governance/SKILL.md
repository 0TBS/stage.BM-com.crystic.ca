---
name: stack-governance
description: Enforces the organization's mandatory technology standard (Figma, Next.js, TypeScript, Supabase/PostgreSQL, Supabase Auth, Backblaze B2, Railway, Cloudflare, GitHub). Use before introducing any new infrastructure, hosting, database, auth, or storage service, or any major dependency — and whenever a substitution like Firebase, Vercel, S3, Neon, PlanetScale, or WordPress is being considered.
---

# Stack Governance

This skill enforces the organization's technology standard.

## Mandatory

- Figma
- Next.js
- TypeScript
- Supabase
- PostgreSQL
- Supabase Auth
- Backblaze B2
- Railway
- Cloudflare
- GitHub

## Decision rule

Before introducing infrastructure or a major dependency:

1. Check whether the mandatory stack already provides the capability.
2. Prefer the existing stack.
3. Only introduce another service when the existing stack genuinely cannot satisfy the requirement.
4. If a core technology would need replacement, stop and ask for authorization.

## Authorized profiles

The database host is the one core choice already authorized, so it does not need
authorization again per project. `service-map.json` declares the permitted
profiles:

- `supabase` — Supabase PostgreSQL, with Supabase Auth, RLS, and generated types.
- `railway` — Railway PostgreSQL, with `drizzle-kit` for migrations and types, and authentication determined per project.

Both use PostgreSQL. Both use Backblaze B2 for images. **Neither is the
default** — the choice is put to the user at the start of discovery and
recorded in state. Proceeding on an assumed profile is not autonomy, it is a
skipped question.

This is the whole of the permitted variation. Everything else in the mandatory
list is fixed, and a choice made under this rule is still a choice — a project
does not drift between profiles mid-build, and reaching for Railway PostgreSQL
because Supabase is momentarily unreachable is a substitution, not a profile.

## Never silently substitute infrastructure.

Examples:

Firebase → Supabase

Vercel → Railway

S3 → Backblaze B2

WordPress → Next.js/Supabase

Figma remains the design source of truth.
