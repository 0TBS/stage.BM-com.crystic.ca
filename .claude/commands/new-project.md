---
description: Execute the complete autonomous project bootstrap workflow on the mandatory stack
---

# New Project

Execute the complete autonomous project bootstrap workflow.

## Steps

1. Understand the product requirement.
2. Ask which database profile the project uses — `supabase` or `railway`. There is
   no default, and it decides what gets provisioned. Recommend one; do not assume it.
3. Determine project name.
4. Determine project type.
5. Inspect available Figma designs.
6. Inspect Cloudflare for the domain.
7. Determine domain/subdomain.
8. Create GitHub repository.
9. Initialize Next.js + TypeScript.
10. Configure the database for the chosen profile.
11. Configure Backblaze B2.
12. Configure Railway.
13. Configure Cloudflare.
14. Implement the application.
15. Implement database.
16. Implement authentication when required.
17. Implement image storage.
18. Run all required tests.
19. Deploy.
20. Browser-test.
21. Fix failures.
22. Repeat verification.
23. Report completion.

Step 2 is asked before anything is inspected or created. The profile decides what
Phase 4 provisions, which tooling produces migrations and types, and whether
authentication comes with the database — changing it later means re-provisioning.
A request that already names the host has answered it; do not ask twice.

Use the mandatory technology standard at all times.
