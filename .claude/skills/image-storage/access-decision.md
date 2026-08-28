# Storage Access Decision

Every bucket is reached one of two ways. Establish which during discovery, before the
bucket is created, and record it in state as `storage.access`.

| | `public` | `private` |
|---|---|---|
| Bucket setting | Public | Private |
| Reached through | `img.[domain]`, CNAME + transform rule | `img.[domain]`, Cloudflare Worker proxy |
| Objects enumerable | no, but any known key is fetchable by anyone | no |
| Egress | free through Cloudflare | free through Cloudflare |
| Autonomous | yes, end to end | yes, once a Worker can be deployed |

Prefer `public` when nothing in the request settles it. Site imagery — heroes, content
photography, headshots, logos, open-graph images — is served to anonymous visitors by
definition, and a private bucket in front of public images adds a Worker to maintain for
no security gained.

Choose `private` when objects must not be fetchable by anyone holding the URL: client
proofs, gated downloads, paid content, anything carrying personal data, anything a
logged-in identity is supposed to gate.

Ask only when the request genuinely leaves it open. "Photo gallery" is public. "Customer
documents" is private. A project can need both — see the two-bucket rule below.

---

## Mode `public`

The bucket is Public and Cloudflare scopes the hostname to it. This is the path in
`SKILL.md` step 5, and the transform rule is what makes it safe: without it the hostname
maps to Backblaze's shared origin and serves any tenant's public bucket.

Public does not mean unauthorized. Uploads still go through the application's own
server-side authorization; only reads are open.

## Mode `private`

Two mechanisms, chosen by how much of the project is gated.

### Worker proxy — a whole private bucket behind `img.[domain]`

The bucket goes Private and a Cloudflare Worker holds a read-only key and signs each
origin request, so the public hostname keeps working while the bucket becomes unreachable
directly.

1. Key scoped to that bucket, **read-only**. The master key is not S3-compatible; do not
   reach for it.
2. Set the bucket's cache directive in Bucket Info — Cloudflare does not cache responses to
   authorized requests by default, so without it every request reaches B2.
3. The Worker's key is an **encrypted** Worker variable. Never in `wrangler.toml`, never in
   the repository.
4. **Remove the transform rule** when the Worker takes the route. The two fight over the
   same hostname.
5. Verify through `img.[domain]` **first**, then flip the bucket to Private, then confirm
   the direct `*.backblazeb2.com` URL now fails. In that order — flipping first takes the
   site down while you debug.

### Presigned URLs — a handful of gated files inside a mostly public site

Keep the public bucket for site imagery and put the gated objects in a second bucket,
`[slug]-private`. The application mints short-lived URLs server-side.

- Key scoped to the private bucket, read-only.
- Presign against the S3 endpoint recorded in state; B2's S3-compatible API supports
  presigning.
- Expiry in minutes. Generate per request in a server route or server action. Never ship
  the key to the browser, and never cache a signed URL in rendered HTML.
- These URLs bypass Cloudflare, so their egress is billed. Correct for occasional
  downloads, wrong for site imagery.

## The two-bucket rule

A bucket is either the public CDN bucket or a private gated bucket. Never both.

Flipping a live bucket's setting to serve one new requirement breaks every page already
depending on the old one. When a project needs both, it gets `[slug]-img` and
`[slug]-private`, each with its own key, and the decision above is made per bucket rather
than per project.
