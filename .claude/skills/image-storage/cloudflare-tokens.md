# Cloudflare API Tokens

The factory needs Cloudflare credentials at two different levels, for two different
jobs, with two different blast radii. They are not interchangeable and must never be the
same token.

| | Factory token | Project token |
|---|---|---|
| Variable | `CF_API_TOKEN` | `CF_PURGE_TOKEN` |
| Job | create zones' DNS records and rules while building | purge one zone's cache at runtime |
| Zone scope | all zones in the account | that project's zone only |
| Permissions | Zone:Read, DNS:Edit, Transform Rules:Edit, Cache Rules:Edit | Cache Purge:Purge |
| Lives in | the factory session environment | that project's Railway environment |
| Read by | the factory, during provisioning | the deployed application, server-side |
| One per | account | project |

The rule that follows from this: **the factory token never enters a project's Railway
environment.** It can edit DNS for every zone in the account, so putting it in one
client's application makes every other client's DNS reachable from that application's
runtime. If a project appears to need DNS editing at runtime, that is a design problem to
raise, not a token to widen.

---

## The factory token

Scoped to **all zones in the account**, deliberately. A token enumerating specific zones
has to be reissued for every new client zone, and a factory that stops working whenever a
project is added is a factory nobody uses.

It needs to do four things:

| Permission | Needed for |
|---|---|
| Zone → Zone: Read | finding the zone, confirming a hostname is free |
| Zone → DNS: Edit | the `img` CNAME, and every record `domain-provisioning` creates |
| Zone → Transform Rules: Edit | the rewrite that scopes `img.[domain]` to one bucket |
| Zone → Cache Rules: Edit | the edge TTL for that hostname |

Zone-wide SSL/TLS mode is **not** on that list. Changing it affects every hostname on the
zone, not just this project's, so where a zone's SSL mode is wrong for B2, report the
difference rather than changing a live zone unilaterally.

Verify it before trusting it, with `GET /user/tokens/verify`, then list zones and confirm
the ones this project needs are actually visible. A listed permission is not access; a
token that verifies but cannot see the zone is scoped to a different account.

## The project token

Created **per project**, scoped to that project's zone, with the single permission
`Zone → Cache Purge: Purge`.

It exists for one reason. Replacing an image at the same object key leaves Cloudflare
serving the stale object for up to the edge TTL, so anything that replaces media — an
admin panel, a CMS action, a content deploy step — has to purge the exact URL afterwards.
That is a runtime operation, so it needs a runtime credential, and a purge-only token is
the smallest one that does the job.

Set it into Railway on both the production and staging services, together with
`CF_ZONE_ID`, which is not a secret but is per-project. Server-side only; never
`NEXT_PUBLIC_`.

**A project that never replaces images at the same key does not need this token.** Sites
whose imagery ships with the repository, or that only ever add new keys, should not carry
a credential they never call. Decide it during discovery alongside the access mode and
record the answer; issuing an unused token is not a free default.

## Creating them

Token creation is an account-level operation. Creating one through the API needs a
credential carrying `User → API Tokens: Edit`, which the factory is not assumed to hold.

- **When such a credential exists**, create the token via the API, verify it, record its
  name and scope in state, and move on.
- **When it does not**, this is a human step. Mark the stage `blocked` — not `failed` —
  and report the exact token name, permission list, and zone scope needed, so the person
  granting it does not have to derive any of that. Then stop. Retrying never converges.

Name tokens for what they are, so the account's token list stays auditable a year from
now: `factory-provisioning` and `[slug]-purge`.

## Rotation and leaks

Cloudflare tokens can be rolled in place, which B2 keys cannot. Roll either token the
moment it is exposed — rolling issues a new value and invalidates the old one — then write
the new value to wherever that token lives.

A leaked factory token carries a second obligation the project token does not: it could
edit DNS on **every zone in the account** while it was exposed, so rolling it closes the
hole but does not answer what was done with it. Review the zones' recent record changes
before calling it handled.

Record only token names and scopes in state. Values live in the environment, and never in
`state.json`, a commit, a log line, or a completion report.
