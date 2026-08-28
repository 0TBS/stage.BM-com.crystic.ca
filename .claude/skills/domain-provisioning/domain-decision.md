# Domain Decision

Every site is reached one of two ways. Establish which during discovery, before any
zone is touched, and record it in state as `domain.mode`.

| | `subdomain` | `new-domain` |
|---|---|---|
| Example | `app.example.com` | `newbrand.com` |
| Cloudflare object | one DNS record on an existing zone | a new zone, plus its records |
| Prerequisite | the parent zone is already in Cloudflare | the domain is registered and its nameservers point at Cloudflare |
| Autonomous | yes, end to end | no — registration and nameservers are human steps |
| Cost | none | a domain purchase |

Prefer `subdomain` when nothing in the request settles it. It is free, reversible, and
completes without waiting on anyone.

Choose `new-domain` when the site is a standalone brand, a client property that must not
live under someone else's domain, or anything being handed over as its own asset.

Ask only when the request genuinely leaves it open and both readings are plausible. A
request naming a hostname has already answered the question — `app.example.com` is a
subdomain, `newbrand.com` is a new domain. Do not ask twice.

---

## Before creating a domain:

1. Search Cloudflare.
2. Determine whether the requested domain exists.

If it exists:
- use the existing zone
- do not create another zone
- preserve unrelated DNS records

If it does not exist:

Determine whether an existing parent zone can be used.

Example:

Requested:
dashboard.example.com

Existing:
example.com

Use:
dashboard.example.com

If no suitable parent domain can be determined:
ask the user.

Never purchase or transfer a domain autonomously.

---

## Mode `subdomain`

The zone already exists. Add records for the new hostname and change nothing else.

Choose a hostname that reads as what the site is: `app`, `dashboard`, `admin`, `staging`,
`img`. Check the hostname is not already resolving before creating it — an existing record
means either the site is already deployed or the name is taken by something else, and both
are reasons to stop rather than overwrite.

Never modify or delete a record you did not create. A zone hosting one site is usually
hosting several.

## Mode `new-domain`

Three steps, and the first two are not yours:

1. **Registration.** Confirm availability, report the price, and stop. The domain is
   bought by a person — §11 requires asking before a financial commitment, and §12
   forbids transferring a domain autonomously.
2. **Nameservers.** Once registered, the domain's nameservers must point at Cloudflare
   before any record will resolve. Done at the registrar, by a person.
3. **Zone and records.** After the zone is active in Cloudflare, the rest proceeds
   autonomously: create records, attach the Railway custom domain, verify SSL and HTTPS.

Mark the stage `blocked`, not `failed`, while waiting on steps 1 and 2. Nothing is wrong;
the access simply does not exist yet. Say precisely what is needed and stop.

Decide the apex convention when the zone is created and apply it consistently: either the
apex serves the site and `www` redirects to it, or the reverse. Do not leave one of them
unresolved.
