---
name: image-storage
description: Provisions and operates the image layer on Backblaze B2 — bucket creation and naming, least-privilege keys, the img.[domain] hostname through Cloudflare, the per-project environment contract including the Cloudflare API token, and the authorized upload path from Next.js. Use when a project needs image or file storage, when setting up or repairing a bucket or the img subdomain, when images 404 or serve stale, or whenever application images, uploads, or media are being implemented.
---

# Image Storage

Backblaze B2 is the canonical store for application images (`CLAUDE.md` §3). The project
database holds metadata and references; B2 holds the objects.

This skill is the procedure for the `backblaze` stage of a build and for every stage of
`/backblaze` on a project that already exists.

Never place application images in Supabase Storage, Cloudflare R2, or AWS S3. R2 being
reachable through the Cloudflare connector is not authorization to use it — that is
`stack-governance`'s decision, not a convenience call.

## Which stage owns what

The work spans three services, so it spans several stages. Do not do it all in one.

| Work | `new-project` stage | `/backblaze` stage |
|---|---|---|
| Bucket, lifecycle | `backblaze` | `bucket` |
| Per-project key | `backblaze` | `key` |
| `img.` hostname, rules | `cloudflare` | `cdn` |
| Environment variables | `railway`, as Phase 4's final step | `app-config` |
| Upload path in the app | `application` | — |

## Conventions

| Thing | Value |
|---|---|
| Slug | the project's domain minus its TLD — `acmecoffee.com` → `acmecoffee` |
| Bucket | `[slug]-img`, and `[slug]-private` when a second gated bucket is needed |
| Public hostname | `img.[domain]` |
| S3 endpoint | whatever `b2_authorize_account` reports for the factory's key, recorded in state |
| Native origin | the `f0XX` host the bucket itself reports — the CNAME target, not the S3 endpoint |

Bucket names are globally unique across all of Backblaze, not per account. On a collision,
prefix the client's initials and record the name that was actually created; every later
step reads the recorded name, never the convention.

## Establish the cluster before the first S3 call

Call `b2_authorize_account` first. It is cluster-agnostic and returns the S3 endpoint,
region, and download host for the account the factory's key belongs to. Record all three
in state. Everything afterwards reads them from state.

The cluster is a property of that account, not a constant of the factory, so it is
**discovered every run and never hardcoded** — not in the service map, not in a skill, not
in a variable set once by hand.

B2 application keys are **cluster-bound**: a valid key presented to the wrong cluster
returns `InvalidAccessKeyId`, which is indistinguishable from a revoked key. So a guessed
or inherited endpoint does not fail visibly as a wrong endpoint — it fails as a dead
credential, and the wrong thing gets replaced.

**Never read `B2_ENDPOINT`, `B2_REGION`, or a public base URL from the environment.** The
factory sets `B2_KEY_ID` and `B2_APP_KEY` and nothing else at factory level. Any other
`B2_*` variable in the session belongs to a different system that happens to share the
machine; it is not stale configuration to be corrected, it is someone else's configuration
to be ignored. Report its presence and move on — see `docs/factory-setup.md`.

## Process

1. **Resolve the cluster.** As above. Record the endpoint and region in state.
2. **Search before creating.** List buckets and look for one belonging to this project. If
   it exists, reuse it and record the identifier — this is what makes the stage idempotent.
   Never create a second bucket for a project that already has one.
3. **Create the bucket.** Read `access-decision.md` for public versus private. Then, on
   every bucket without exception:
   - Object Lock **off**. It permanently prevents replacing an image.
   - Lifecycle → **keep only the last version of the file**. Without it every replaced
     object is retained and billed forever.
   - Default encryption only where the client requires it; it adds nothing for public
     images and complicates nothing either way.
4. **Create the per-project key**, scoped to that one bucket. Never use the master key in
   an application, and never reuse the factory key. See the key model below.
5. **Wire the hostname.** Read `cloudflare-tokens.md` first — this step needs the
   factory-level Cloudflare token, and the project needs one of its own.
   - `CNAME img → [the f0XX native origin]`, **proxied** (orange cloud). Grey cloud bills
     the client for every download; proxied egress between B2 and Cloudflare is free, and
     is the entire reason for this pairing.
   - A URL-rewrite rule scoping the hostname to this bucket:
     `concat("/file/[bucket]", http.request.uri.path)`. **This is required, not optional.**
     The CNAME alone maps `img.[domain]` to the shared origin, so without the rule anyone
     can pull another Backblaze tenant's public bucket through the client's domain.
   - A cache rule for that hostname, edge TTL one month. B2 sends no cache headers, so
     without it Cloudflare falls back to extension defaults and re-fetches more than it
     should.
6. **Write the environment.** The contract below, into Railway, on both the production and
   staging services. Secrets go to the Railway environment and never into the repository —
   `validate-secrets.sh` blocks the commit either way, but the rule is the point, not the
   hook.
7. **Implement the upload path.** Browser → Next.js → authorization → B2, with the
   metadata row written to the project database. The upload is authorized server-side; the
   B2 credential never reaches the browser. Validate type and size before accepting a file,
   and strip EXIF from anything a client supplied — client photographs routinely carry the
   GPS coordinates of the client's home.
8. **Verify.** Below.

## The key model

Two B2 keys, and confusing them is the failure this section exists to prevent.

| | Factory key | Project key |
|---|---|---|
| Scope | **All buckets** | the one bucket |
| Capabilities | list and create buckets, read and write files | read, write, delete files |
| Used by | the factory, during provisioning | the deployed application |
| Lives in | the factory session environment | that project's Railway environment |

Both use the variable names `B2_KEY_ID` and `B2_APP_KEY`, in different environments and
never with the same value. A per-project key sitting at factory level cannot provision
anything — it is restricted to a bucket that predates the project being built — and a
factory key sitting in a project's Railway environment gives that application write access
to every other client's images.

`B2_BUCKET` and the public base URL are **per-project values and must never be set at
factory level**. A global default pointing at one client's bucket invites writing another
client's images into it.

## The environment contract

| Variable | Level | Secret | Notes |
|---|---|---|---|
| `B2_KEY_ID`, `B2_APP_KEY` | factory | yes | All-buckets key; provisioning only |
| `CF_API_TOKEN` | factory | yes | zone and DNS; see `cloudflare-tokens.md` |
| `B2_KEY_ID`, `B2_APP_KEY` | project | yes | bucket-scoped key, Railway, server-side |
| `B2_BUCKET` | project | no | the name actually created |
| `B2_ENDPOINT`, `B2_REGION` | project | no | as `b2_authorize_account` reported them this run |
| `NEXT_PUBLIC_IMG_BASE` | project | no | `https://img.[domain]` |
| `CF_ZONE_ID` | project | no | the zone the hostname lives on |
| `CF_PURGE_TOKEN` | project | yes | purge-only, that zone; see `cloudflare-tokens.md` |

No B2 or Cloudflare credential ever carries a `NEXT_PUBLIC_` prefix. That prefix inlines
the value into the client bundle, which publishes it.

Reference images through one helper rather than concatenating the base URL across
components, so the host stays swappable:

```ts
export const img = (path: string) =>
  `${process.env.NEXT_PUBLIC_IMG_BASE}/${path.replace(/^\//, "")}`;
```

`next/image` will not load a remote host until it is listed in `next.config.js`
`images.remotePatterns`. Add `img.[domain]` there when the hostname is created, not when
the first image 404s.

## Replacing an image on a live site

Two options, and the difference is a live-traffic decision rather than a preference.

- **Same key** — the URL does not change, so no code changes, but Cloudflare keeps serving
  the cached object for up to the edge TTL. The purge is mandatory, not a follow-up, and
  it is why the project holds `CF_PURGE_TOKEN`. Verify in a fresh private window.
- **New key** (`hero-v2.webp`) — correct everywhere immediately, no purge, but it is a code
  change and goes through staging like any other.

Prefer the new key for anything referenced in one or two places. Use same-key-plus-purge
for bulk swaps where editing dozens of references is not practical.

## Verification

Not complete until all of these hold:

1. An object uploaded through the application's own authorized path appears in the bucket.
2. It loads over `https://img.[domain]/...`, in a browser.
3. The response carries `cf-cache-status` — proof it went through Cloudflare rather than
   direct to B2. Its absence means the record is grey-cloud and the client is being billed.
4. A path that is not in the bucket returns B2's own "file not present" error, not another
   tenant's content. This is the transform rule doing its job; if it returns something
   else, the rule is missing or names the wrong bucket.
5. Retrieval works from the deployed application, not only from curl.
6. The bucket-scoped project key cannot list other buckets.

## Blocked, not failed

Absent access is `blocked` and is reported with the specific credential needed. There is
nothing here to repair and retrying never converges.

| Missing | Blocks |
|---|---|
| Factory B2 key with All-buckets access | bucket creation — the whole stage |
| `CF_API_TOKEN` | the `img.` hostname, its rules, and verification step 3 |
| Per-project B2 key | the application's upload path |

A key that authenticates but is refused for one bucket is not blocked — it is scoped
wrongly, which is a finding to report, not a repair to attempt with a wider credential.

## Guardrails

- **Never commit an application key.** If one leaks, delete it in Backblaze immediately and
  issue another; B2 keys cannot be rotated in place.
- **Scope every project key to one bucket.** Read-only unless a write path genuinely needs
  writes.
- **Proxied always.** A grey-cloud `img` record converts free egress into a billed line.
- **Object Lock stays off** on image buckets.
- **Confirm before deleting** any object, and before flipping a live bucket between public
  and private. Both break running pages instantly, and deletion is destructive under §12.
- **Grep the repository for `backblazeb2.com`** before shipping. A raw B2 URL anywhere in
  the application bypasses Cloudflare and is billed as egress.
