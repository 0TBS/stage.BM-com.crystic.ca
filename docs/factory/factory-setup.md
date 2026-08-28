# Factory setup

`install.md` puts the files in place. This puts the credentials in place. Both are needed
before a build can run, and this one is done once per machine rather than once per project.

The factory builds every project from nothing. It creates the repository, the database,
the bucket, the service, and the DNS records itself, and it derives every per-project
value during the build. So the number of things you configure by hand is deliberately
small:

| Level | What exists | How many |
|---|---|---|
| Factory | a B2 All-buckets key, a Cloudflare API token | two credentials, set once |
| Project | everything else | created during the build, per project |

Nothing else belongs at factory level. That is the whole rule, and the rest of this
document is what follows from it.

---

## 1. The Backblaze key

Create a B2 account if there is not one, then **Application Keys → Add a New Application
Key**:

- Allow access to: **All** buckets. The factory creates buckets; a key restricted to one
  bucket cannot, at any endpoint, and fails in a way that looks like an authorization
  problem rather than a scope problem.
- Capabilities: list and create buckets, and read and write files.
- No file-name prefix, no expiry.

Expose it to the session as `B2_KEY_ID` and `B2_APP_KEY`. The `applicationKey` value is
shown **once** — capture it straight into the password manager.

Do not set an endpoint, a region, or a bucket. The account's cluster is discovered each
run with `b2_authorize_account`, which is cluster-agnostic, and B2 keys are cluster-bound
in a way that makes a hand-set endpoint actively harmful: present a valid key to the wrong
cluster and it returns `InvalidAccessKeyId`, which reads as a revoked key.

**Verify:** `b2_authorize_account` succeeds and reports an S3 endpoint, and listing buckets
against that endpoint returns something rather than a scope error.

## 2. The Cloudflare token

**My Profile → API Tokens → Create Token → Custom token.** Permissions, all zone-level:

| Permission | Needed for |
|---|---|
| Zone: Read | finding zones, confirming a hostname is free |
| DNS: Edit | every record the factory creates |
| Transform Rules: Edit | scoping `img.[domain]` to one bucket |
| Cache Rules: Edit | the edge TTL on that hostname |

Zone resources: **all zones in the account**, not an enumerated list. A token naming
specific zones has to be reissued for every new client, and a factory that breaks whenever
a project is added is a factory nobody uses.

Name it `factory-provisioning` and expose it as `CF_API_TOKEN`.

**Verify:** `GET /user/tokens/verify` returns active, and listing zones returns the ones
you expect. A token that verifies but sees no zones is scoped to a different account.

Full detail, including the per-project purge token the factory issues during a build, is
in `.claude/skills/image-storage/cloudflare-tokens.md`.

## 3. The other services

GitHub, Supabase, Railway and Figma are reached through MCP connectors rather than raw
credentials, so there is nothing to set here — authorize them in connector settings and
`mcp-discovery` will find them. A browser is needed for verification; Chromium and
Playwright are already present in the web environment.

---

## What must not be set at factory level

These are **per-project values**, created during a build and written to that project's
Railway environment:

```text
B2_BUCKET            B2_ENDPOINT         B2_REGION
NEXT_PUBLIC_IMG_BASE CF_ZONE_ID          CF_PURGE_TOKEN
```

Plus the per-project B2 key, which reuses the names `B2_KEY_ID` and `B2_APP_KEY` inside
that project's Railway environment and never carries the factory key's value.

A factory-level default here is not merely untidy. `B2_BUCKET` pointing at one client's
bucket means the next build writes a second client's images into it, and the failure is
silent — the upload succeeds.

## Inherited variables are not configuration

The likeliest thing to go wrong on a machine that already runs other tooling is that the
factory finds `B2_*` or `CF_*` variables it did not set, left behind by an unrelated
system, and treats them as its own configuration.

They are not. **A variable the factory did not set belongs to whatever set it.** Do not
read it, and do not "fix" it — correcting another system's endpoint to match this one's
account breaks that system and teaches the factory to trust the value next time.

Check what is present before the first build:

```bash
env | grep -E '^(B2|CF|CLOUDFLARE|BACKBLAZE)_' | cut -d= -f1
```

Anything beyond `B2_KEY_ID`, `B2_APP_KEY`, and `CF_API_TOKEN` is inherited. Unset it for
the factory's session, or leave it and rely on the skills ignoring it — but know it is
there, because it is what makes a working credential look revoked.

This is not hypothetical. The endpoint and bucket recorded in `docs/audit.md` as
"misconfigured" were correct values belonging to a different project's environment; the
remedy was never to correct them.

---

## Verifying the whole thing

Run capability discovery in a scratch directory and read what it wrote:

```text
Run mcp-discovery against the service map and show me capabilities.json.
```

Every required service should be `available`. `backblaze` should be `available` with a
recorded endpoint that came from `b2_authorize_account`, not from the environment.
`cloudflare` should be `available` with the zones visible.

Anything `blocked` names the credential it needs. A blocked required service stops a build
in Phase 2a before a single resource is created, which is the intended behaviour — fix the
credential rather than starting a build to see how far it gets.
