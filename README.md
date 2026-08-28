# stage.BM-com.crystic.ca

Staging site for the client **BM**, published for review before BM's own domain
exists. It serves at **https://stage.bm-com.crystic.ca**.

Everything on it is placeholder content. Names, figures, quotations and contact
details are invented, a banner on every page says so, and no BM production data
belongs on this host.

## The stack

Built on the organization's mandatory stack (see [`CLAUDE.md`](./CLAUDE.md)),
under the **`railway`** database profile.

| Layer | Choice |
|---|---|
| Application | Next.js 16 + TypeScript, App Router |
| Database | Railway PostgreSQL, Drizzle migrations and types |
| Authentication | none — the site has no accounts and no admin area |
| Image storage | Backblaze B2 bucket `stage-bm-com-crystic-img`, provisioned but not yet in use |
| Hosting | Railway, project `bm-staging` |
| DNS | Cloudflare, zone `crystic.ca` |
| Design | proposed by the build; no Figma file exists for this project |

## Layout

```text
app/            pages (home, about, services, contact, 404), robots.txt, the contact server action
components/     site chrome, the contact form, and every piece of artwork as inline SVG
content/site.ts all copy on the site, in one file
lib/            database client, schema, and the form's validation schema
drizzle/        migrations — 0000 creates the table, 0001 applies RLS and grants
scripts/        db-setup.mjs (runs before each deploy) and local-db.sh (throwaway Postgres)
tests/          unit and integration (vitest), end-to-end (playwright)
```

## Staging protections

Three independent noindex signals, because a crawler that ignores one still
meets the others: the `X-Robots-Tag` response header on every path, a
disallow-all `robots.txt`, and `robots` metadata in the document head.

## Database

One table, `contact_submissions`, written by the contact form and read by
nothing in the application.

The application connects as **`bm_app`**, a role that holds `INSERT` on that one
table and nothing else. Row Level Security is enabled and `FORCE`d, with a
single INSERT policy. There is no SELECT grant and no SELECT policy, so even a
successful injection against the form cannot read back what other visitors
submitted. The Postgres superuser credential is used only by
`scripts/db-setup.mjs`, which runs as Railway's pre-deploy step; the running
application never holds it.

`db-setup.mjs` is idempotent: it ensures the role, applies migrations, seeds two
obviously fake rows only when the table is empty, and then proves from the app
role's own session that INSERT works and SELECT is refused.

## Working on it

```bash
npm install
npm run db:local        # throwaway Postgres; prints the two connection URLs
export ADMIN_DATABASE_URL=... DATABASE_URL=... APP_DB_PASSWORD=local_dev_password
npm run db:setup        # role, migrations, seed
npm run dev
```

Checks, all of which must pass before a deploy:

```bash
npm run typecheck
npm run lint
npm test                # unit + integration; integration skips with no database
npm run build
npm run test:e2e        # against a production build on :3100
BASE_URL=https://stage.bm-com.crystic.ca npm run test:e2e   # against the deployed site
```

Browser tests need this environment's Chromium settings — see
[`.claude/skills/testing/browser-launch.md`](.claude/skills/testing/browser-launch.md).
Do not run `playwright install`.

## Deploying

Railway builds from `main` on push. Each deploy runs `npm run db:setup` as its
pre-deploy step, then `npm run start`.

## Known gaps

- **No `img.` hostname.** `img.stage.bm-com.crystic.ca` is four labels deep on a
  Free-plan zone, whose Universal SSL certificate covers only one level below the
  apex. The image standard requires that record to be proxied, and a proxied
  record here would serve an invalid certificate. The bucket exists; the hostname
  and the bucket-scoped key wait for `/backblaze` once BM has their own domain.
- **The site therefore ships no raster images.** All artwork is inline SVG, so
  nothing depends on the missing hostname.
- **`drizzle-kit` carries a moderate `esbuild` advisory** in its dev toolchain.
  It is a dev dependency and not in the deployed bundle; `npm audit fix --force`
  would downgrade drizzle-kit to a breaking 0.18.

## The factory

This repository also carries the Autonomous SaaS Factory engineering system from
[`0TBS/EthansClaudeEngineeringSystem`](https://github.com/0TBS/EthansClaudeEngineeringSystem)
(commit `2d248fc`), installed project-locally: `CLAUDE.md`, `.claude/skills/`,
`.claude/commands/`, `.claude/hooks/`, `.claude/settings.json` and the `.factory/`
templates. `docs/factory/` holds the upstream install and credential notes.
`.factory/state.json` and `.factory/capabilities.json` are this build's run
state and are deliberately not committed.
