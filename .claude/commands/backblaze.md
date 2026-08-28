---
description: Attach Backblaze B2 image storage and its img hostname to an existing deployed project
---

# Backblaze

Give an existing project its image layer: a Backblaze B2 bucket, a scoped key, the
`img.[domain]` hostname through Cloudflare, and the environment variables that connect
them. The project already exists and is already deployed — this attaches storage to it, it
does not build anything.

For creating a project from scratch, use `/new-project`, whose `backblaze`, `cloudflare`,
and `railway` stages do this work inline. This command never provisions GitHub, a
database, or a Railway service.

The procedure is the `image-storage` skill. This command is the entry point and the stage
plan; the skill is how each stage is executed.

## 1. Classify the request

| Case | What it is | Risk |
|---|---|---|
| **A · first bucket** | The project has no image storage; images are in the repository, or there are none yet | Low — nothing existing changes |
| **B · additional bucket** | The project has a working public bucket; add a private one for gated files | Low–moderate — both must serve afterwards |
| **C · migrate existing media** | Images are being moved from somewhere else — Supabase Storage, S3, a WordPress uploads directory | **Moderate — live pages change origin** |

Resolve it by inspection rather than by asking: look for an existing bucket for this
project, and for `NEXT_PUBLIC_IMG_BASE` in the Railway service.

**Case C is a cutover of every image on the site.** Upload to B2 and verify before changing
a single reference, keep the old origin serving until the new one is confirmed, and change
the references in one deploy rather than a page at a time.

## 2. Decide the shape

Two decisions, both recorded in state before anything is created:

- **`storage.access`** — public or private. Read `image-storage/access-decision.md`. Site
  imagery is public; gated or personal files are private. A project needing both gets two
  buckets, never one bucket flipped.
- **whether the project needs `CF_PURGE_TOKEN`** — read
  `image-storage/cloudflare-tokens.md`. It is needed only where something replaces media
  at the same object key: an admin panel, a CMS action, a content deploy step. A site whose
  imagery ships with the repository does not get a credential it never calls.

The bucket name and hostname follow the conventions in `image-storage/SKILL.md` unless the
project already has ones recorded, in which case the record wins.

## 3. Execute

Stages are declared in `<factory>/attach-backblaze-plan.json`, resolved as
`autonomous-provisioning/reference/factory-paths.md` describes; run state is written to
`<project>/.factory/state.json`. In order:

1. **discovery** — which project, which domain, which case, which access mode
2. **bucket** — verify the cluster with `b2_authorize_account`, search for an existing
   bucket, create only if absent, set lifecycle and Object Lock
3. **key** — a bucket-scoped project key, least privilege
4. **cdn** — the proxied `img` CNAME, the transform rule scoping the hostname to this
   bucket, and the cache rule
5. **app-config** — the environment contract into Railway, on production **and** staging
6. **verification** — an upload through the application's own path, retrieved over the
   hostname, in a browser

`bucket` and `cdn` both need credentials the factory may not hold — an All-buckets B2 key
and `CF_API_TOKEN`. Missing either is `blocked`, not `failed`: report the exact credential
and scope needed and stop. Do not substitute R2 or Supabase Storage to route around it.

Never modify or delete a DNS record you did not create, and never repoint an `img` record
that is already serving another bucket without treating it as case C.

## 4. Verify

Not complete until all of these hold:

- an object uploaded through the application's authorized path appears in the bucket
- it loads over `https://img.[domain]/...` in a browser
- the response carries `cf-cache-status` — absent means the record is grey-cloud and the
  client is paying for egress
- a path not in the bucket returns B2's own error, not another tenant's content
- the project key cannot list other buckets
- in case C, every migrated image resolves and no page still references the old origin
  (grep the repository for `backblazeb2.com` and the previous host)

## Completion report

- project, domain, and the case handled
- bucket name, cluster, and access mode
- keys created, by name and scope — never values
- Cloudflare records and rules created, by name
- environment variables set, and on which Railway services
- whether a purge token was issued, and why or why not
- what was verified, and in which browser
- anything left requiring human action
