---
description: Attach a domain or subdomain to an existing deployed project
---

# Domain

Put an existing project on a domain or subdomain. The project already exists and is
already deployed — this attaches a hostname to it, it does not build anything.

For creating a project from scratch, use `/new-project`. This command never provisions
GitHub, a database, storage, or a Railway service.

## 1. Classify the request

Three cases. They look similar and carry very different risk.

| Case | What it is | Risk |
|---|---|---|
| **A · first hostname** | The project serves on a generated `*.up.railway.app` URL and has no custom domain | Low — nothing existing changes |
| **B · additional hostname** | The project already has a working hostname; add another (`staging.`, `www.`, a second brand) | Low–moderate — both must serve afterwards |
| **C · repoint a live hostname** | A hostname already serving real traffic is moved to a different service, or the project is moved to a different hostname | **High — this is a cutover** |

Establish which case this is before touching anything. If the answer is not obvious from
the request, resolve it by inspection: look up the Railway service's current domains and
check whether the target hostname already resolves.

**Case C requires explicit approval before any DNS change.** It can interrupt live traffic
and it is not a configuration change. Say what will change, what the exposure is, and stop.

## 2. Decide the hostname

Read `domain-provisioning/domain-decision.md`. Establish `domain.mode`:

- **`subdomain`** — a record on a zone already in Cloudflare. Autonomous end to end.
- **`new-domain`** — needs the domain registered and its nameservers pointed at Cloudflare
  first. Both are human steps; mark the stage `blocked` and stop, do not retry.

A request naming a hostname has already answered this.

## 3. Execute

Stages are declared in `<factory>/attach-domain-plan.json`, resolved as
`autonomous-provisioning/reference/factory-paths.md` describes; run state is written to
`<project>/.factory/state.json`. In order:

1. **discovery** — which project, which hostname, which case, which mode
2. **domain** — resolve the Cloudflare zone; confirm the hostname is not already in use
3. **service** — locate the existing Railway service and add the custom hostname to it
4. **dns** — create the Cloudflare records pointing at the Railway target
5. **verification** — DNS resolves, certificate is valid, the site actually serves

Never modify or delete a DNS record you did not create. A zone usually hosts several
sites, and the records you did not create belong to them.

## 4. Verify

Not complete until all of these hold:

- the hostname resolves
- HTTPS serves with a valid certificate for that exact hostname
- the site loads over the new hostname in a browser, not just to a `200` from curl
- the previously working hostname still works, in cases B and C
- `www` and apex both resolve as intended, when the mode is `new-domain`

Certificate issuance is not instant. A hostname that resolves but fails TLS is usually
mid-issuance rather than misconfigured — wait and re-check before changing anything.

## 5. In case C only

- Lower the record's TTL before the cutover so a rollback propagates quickly.
- Keep the old target serving until the new one is verified.
- Redirect the old hostname with 301s once the new one is confirmed; do not leave two
  hostnames serving the same content indefinitely, it splits search ranking.
- Know the rollback: the previous record values, written down before they change.

## Completion report

- project and Railway service
- hostname attached, and the mode used
- DNS records created, by name and type
- certificate status
- what was verified, and in which browser
- for case C: what changed, what the rollback is, and which redirects were added
- anything left requiring human action
