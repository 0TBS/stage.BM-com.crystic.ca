---
name: mcp-discovery
description: Establishes which service capabilities actually exist before provisioning — enumerating real MCP tools for GitHub, Figma, Supabase, Backblaze, Railway, Cloudflare, and browser, classifying them as read, write, or destructive, and falling back to CLI/API or reporting the gap when a capability is absent. Use before provisioning or configuring infrastructure, and whenever it is unclear whether a service operation is available in this session.
---

# MCP Discovery

Before provisioning infrastructure:

1. Inspect available MCP tools.
2. Identify tools corresponding to:
   - GitHub
   - Figma
   - Supabase
   - Backblaze
   - Railway
   - Cloudflare
   - browser
3. Determine available read operations.
4. Determine available write operations.
5. Determine whether destructive operations exist.
6. Record the available capabilities.

Never invent MCP tool names.

If an operation is unavailable through MCP, use an available
CLI/API integration when permitted.

If neither exists, report the missing capability.

---

## Where capabilities are recorded

Step 6 writes `<project>/.factory/capabilities.json` in the project being provisioned. It is the discovered counterpart to `<factory>/service-map.json`, which declares what is required — and which lives with the factory, not with the project, so that one service map governs every build. Resolve both roots as `autonomous-provisioning/reference/factory-paths.md` describes.

Discovery reads the map, probes each service named in it, and writes one entry per service:

```json
{
  "generated_at": "2026-08-25T18:40:00Z",
  "services": {
    "github": {
      "required": true,
      "status": "available",
      "access": "mcp",
      "tools": {
        "read": ["mcp__github__get_me", "mcp__github__list_branches"],
        "write": ["mcp__github__create_repository", "mcp__github__push_files"],
        "destructive": ["mcp__github__delete_file"]
      },
      "notes": "authenticated as 0TBS"
    },
    "cloudflare": {
      "required": true,
      "status": "blocked",
      "access": "none",
      "tools": { "read": [], "write": [], "destructive": [] },
      "notes": "connector requires authorization; no CF_API_TOKEN; no wrangler"
    }
  }
}
```

Record only tool names that were actually observed. An empty array means none was found, never that none exists.

## Status rules

Resolve each service against its `required` flag in the service map:

| Situation | Status |
|---|---|
| Capability present for what the run needs | `available` |
| Optional service absent, or present but partial (reads work, writes do not) | `degraded` |
| Required service with no MCP, CLI, or API path | `blocked` |

A `blocked` required service stops the run before any resource is created. Report the specific access needed and stop — do not substitute another provider to route around it, and do not begin provisioning in the hope it resolves later. A `degraded` service proceeds with its limitation recorded.

## Configuration vs secrets

A service entry may carry a `config` block and a `secrets` list. They are not the same
kind of thing and must not live in the same place.

- **`config`** — non-sensitive rules and scopes: how a value is to be established, what a
  credential must be able to do, which variables belong at which level. It lives in
  `service-map.json`, versioned and reviewable.
- **`secrets`** — names only, never values. The values arrive through the environment.
  A value belongs in the repository under no circumstances; the `validate-secrets` hook
  blocks a commit that carries one.

`config` deliberately holds no endpoints or regions. Where a service can report its own,
**the service is the authority** and the value is discovered per run and recorded in state:

| Service | Ask | Record |
|---|---|---|
| Backblaze B2 | `b2_authorize_account` (cluster-agnostic) | S3 endpoint, region, download host |
| Cloudflare | `/user/tokens/verify`, then list zones | which zones the token can actually see |

## Environment variables are not evidence

The only environment variables that are configuration are the ones the factory itself
sets — `service-map.json` names them in each service's `secrets`. Anything else matching a
service's prefix belongs to whatever put it there, which on a working machine is usually
another tool entirely.

An inherited variable is not a capability, not a default, and not something to correct.
Correcting it breaks the system that owns it, and using it points this run at an account
the factory's own credential does not belong to. Record its presence as a note on the
service entry — so the report reads "found and ignored" rather than leaving someone to
wonder — and probe the service for the real answer.

A valid Backblaze key once read as revoked for as long as nobody checked, because an
inherited endpoint named a cluster that key did not belong to and every probe used it.
The credential was never the problem.

## Probing rules

This session's tool surface is not static. Servers connect, disconnect, and reconnect mid-run, and schemas load on demand rather than being listed up front.

- Search for tools by keyword rather than assuming a name. Exact names vary in ways that are not guessable — hyphens and underscores differ between servers.
- A miss is provisional. A server still connecting returns nothing and then appears moments later; re-probe before concluding a capability is absent.
- Authentication state is a capability fact. A server that is installed but unauthorized is `blocked`, not `available`.
- Prefer a read-only probe that proves access over the presence of a tool name. A listed tool with dead credentials is not a capability.
