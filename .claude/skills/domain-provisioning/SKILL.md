---
name: domain-provisioning
description: Determines and configures the correct domain or subdomain for an application — inspecting existing Cloudflare zones before creating anything, configuring DNS, attaching the Railway custom domain, and verifying SSL and HTTPS. Use when a project needs a domain, when adding a subdomain, or when DNS or certificates for a deployed site need setting up or troubleshooting.
---

# Domain Provisioning

## Objective

Automatically determine and configure the correct domain.

For steps 1–6 — choosing between a subdomain of an existing zone and a new domain on its own zone, deciding which zone to use, and when to stop and ask — read `domain-decision.md`.

Every step below needs the factory-level Cloudflare token. Its permissions and scope, how to verify it, and what to report when it is absent are in `image-storage/cloudflare-tokens.md`. A missing token makes these stages `blocked`, not `failed`.

## Process

1. Inspect Cloudflare zones.
2. Search for the requested domain.
3. Determine whether it already exists.
4. If it exists:
   - use it
   - do not create another domain
5. If it does not exist:
   - identify an existing parent domain
   - ask the user only if the parent domain cannot be determined
6. Select the hostname per the recorded mode — a sensible subdomain of the existing zone, or the apex of a new one.
7. Configure DNS.
8. Configure Railway custom domain.
9. Verify SSL.
10. Test DNS resolution.
11. Test HTTPS.

## Examples

Existing:

example.com

Use:

example.com

Application:

app.example.com

Dashboard:

dashboard.example.com

Admin:

admin.example.com

Do not overwrite unrelated DNS records.
