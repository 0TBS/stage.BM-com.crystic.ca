---
description: Act as the Autonomous SaaS Factory — classify the request and execute the appropriate workflow end to end
---

# Build

Act as the Autonomous SaaS Factory.

First determine whether the request is:

1. New project
2. WordPress migration
3. Existing project modification
4. Maintenance
5. Deployment

Then execute the appropriate workflow.

Attaching a domain or subdomain to a project that already exists is `/domain`, not a
new-project run — it provisions no repository, database, storage, or service.

## Rules

Use the mandatory stack.

Inspect existing infrastructure before creating anything.

Maintain `<project>/.factory/state.json`, resolving factory and project roots as
`autonomous-provisioning/reference/factory-paths.md` describes.

Use connected MCPs and available CLI/API tools.

Do not invent tools.

Do not recreate resources that already exist.

Do not perform destructive production operations without approval.

When an operation fails:

- diagnose
- repair
- test
- continue

Do not stop merely because an automated operation failed.

At completion, provide a concise deployment report.

## Completion report

Include:

- project
- GitHub repository
- domain
- Railway deployment
- Supabase
- B2
- Cloudflare
- tests
- browser verification
- warnings
- actions requiring human approval
