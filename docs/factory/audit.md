# Initialization Audit — Autonomous SaaS Factory

**Date:** 2026-08-25
**Scope:** Full repository inspection; validation of skills, commands, architecture rules, and connected MCP capabilities.
**Constraint:** Read-only. No external infrastructure was created or modified.

> **Point-in-time record.** Findings below describe the repository as audited on the date above and are not updated in place. Since the audit, `autonomous-provisioning` was added as the orchestrator and `project-bootstrap` was folded into it as `reference/build-phases.md`; references to `project-bootstrap` below should be read as referring to that file.

> **Re-verification, 2026-08-28.** A full capability probe was re-run against the live session. **Both CRITICAL findings are now resolved** — the Cloudflare token and the factory-level Backblaze key both exist and work. **Both HIGH findings are unchanged and still open.** One new blocker was found that the original audit had recorded as working: Chromium cannot complete HTTPS connections, which removes the browser verification `CLAUDE.md` §13 and §15 require. It is filed below as CRITICAL-3. Dated notes on each affected finding carry the detail.

---

## Verdict

The **governance layer is sound**. All seven skills and both commands are well-formed and load correctly; the architecture rules in `CLAUDE.md` are internally consistent and the skills do not contradict them.

The **execution layer is not ready**. Two of the eight mandatory stack components — Cloudflare and Backblaze B2 — have no working access from this session. Both are load-bearing: between them they gate every domain workflow, every deployment verification step, and the entire image-storage standard. The factory can plan correctly and cannot yet execute a full project end to end.

One prohibited technology, Vercel, has live write access.

> **Revised verdict, 2026-08-28.** The governance layer is sound and has grown: 10 skills, 5 commands, three registered hooks, a `.gitignore`, and `.factory/` state and plan files. All load correctly and none contradicts `CLAUDE.md`.
>
> **The execution layer is now provisioning-ready and not yet completion-ready.** Both blocked stack components are working: Cloudflare across 14 zones, Backblaze with a factory-level All-buckets key. A project can now be created, provisioned, given a domain, given image storage, and deployed — the end-to-end path the original verdict said was unavailable.
>
> What it cannot do is *finish*. CRITICAL-3 removes browser verification, and §15 makes browser-verified user flows a condition of reporting a project complete. The constraint has moved from the start of the pipeline to the end of it: the factory can build and ship, and cannot yet prove what it shipped works. Until that is restored, deployments should be verified as far as `curl` reaches and completion reports should state which §13 checks were not performed.
>
> Vercel still has live write access.

> **Verdict, second revision, 2026-08-28 (later the same day).** CRITICAL-3 is resolved; the paragraph above is superseded within hours of being written. Browser verification works, so **all three CRITICAL findings are now closed and the execution layer is end-to-end capable**: a project can be created, provisioned, given a domain and image storage, deployed, and verified in a real browser against real user flows. Nothing in the mandatory stack is blocked.
>
> One limit survives and is not a defect to fix but a fact to design around: the agent proxy re-terminates TLS, so **no tool here can inspect an origin server's real certificate**. §9 step 9 and the SSL portion of `production-deployment` must be satisfied from Cloudflare or Railway status rather than from a browser. Recorded in `testing/browser-launch.md`.
>
> What remains open across the whole audit is now governance and build work — Vercel's write access, the registrar gap, the starter template, the Figma skill, the estate rule — and no item of it is a capability the factory lacks. Vercel still has live write access.

---

## 1. Repository inventory

> **Superseded, 2026-08-28.** Now 38 tracked files, 54 commits, on branch `claude/test-environment-bdwjft`, clean tree. 10 skills (the 7 below plus `autonomous-provisioning`, `image-storage`, `mcp-discovery`; `project-bootstrap` folded into `autonomous-provisioning` per the preamble), 5 commands (`new-project`, `migrate-wordpress`, `build`, `domain`, `backblaze`), 3 registered hooks, and `.factory/` holding `service-map.json` and three plan files. Of the absences listed below, `.gitignore` and `settings.json` now exist; `.mcp.json` and `agents/` still do not, and no `.env` is present or wanted. `templates/` is still empty (MEDIUM-5).

16 tracked files, 12 commits, branch `claude/project-folder-setup-pmmb6l`, clean tree, no conflict with `main`.

```text
CLAUDE.md                                    operating standard (root, loads automatically)
README.md                                    usage guide
.claude/skills/  ×7                          stack-governance, project-bootstrap,
                                             domain-provisioning, wordpress-migration,
                                             testing, security, production-deployment
.claude/commands/ ×2                         new-project, migrate-wordpress
.claude/hooks/                               EMPTY (.gitkeep only)
templates/                                   EMPTY (.gitkeep only)
docs/                                        this file
```

Absent: `.gitignore`, `.mcp.json`, `settings.json`, `agents/`, any `.env`.

## 2. Skill and command validation

| Artifact | Frontmatter | Name matches directory | Trigger-shaped description | Loads |
|---|---|---|---|---|
| `stack-governance` | valid | yes | yes | confirmed |
| `project-bootstrap` | valid | yes | yes | confirmed |
| `domain-provisioning` | valid | yes | yes | confirmed |
| `wordpress-migration` | valid | yes | yes | confirmed |
| `testing` | valid | yes | yes | confirmed |
| `security` | valid | yes | yes | confirmed |
| `production-deployment` | valid | yes | yes | confirmed |
| `/new-project` | valid (optional) | n/a | n/a | confirmed |
| `/migrate-wordpress` | valid (optional) | n/a | n/a | confirmed |

All nine registered in-session. No conflicting or duplicated instructions found across skills. No skill contradicts `CLAUDE.md`.

## 3. Connected capability matrix

| Mandatory component | Access | Status |
|---|---|---|
| GitHub | MCP | **OK** — authenticated as `0TBS`, repo scope confirmed |
| Supabase | MCP | **OK** — org `BrandingCentres.com`, 4 healthy projects (PG 17) |
| Railway | MCP | **OK** — account `brandingcentresca`, 13 projects |
| Figma | MCP | **Degraded** — authenticated (`zeynep@brandingcentres.com`), **starter tier** |
| Next.js / TypeScript | local | **OK** — Node 22.22.2, npm/pnpm/yarn present |
| PostgreSQL | local | **OK** — `psql` 16.13 client (servers are PG 17) |
| **Cloudflare** | MCP (wrong surface) | **BLOCKED** — connector authorized, but exposes no zone or DNS tooling; see CRITICAL-1 |
| **Backblaze B2** | env credentials | **BLOCKED** — key valid but pointed at the wrong cluster and scoped to one bucket; see CRITICAL-2 |

Browser/E2E testing is viable: Chromium and Playwright are pre-installed.

No CLI fallback exists for any service — `gh`, `wrangler`, `cloudflared`, `b2`, `aws`, `supabase`, `railway` are all absent.

> **Re-verified, 2026-08-28.** The matrix now reads:
>
> | Mandatory component | Access | Status |
> |---|---|---|
> | GitHub | MCP | **OK** — `0TBS` |
> | Supabase | MCP | **OK** — org `BrandingCentres.com`, 5 healthy projects (PG 17) |
> | Railway | MCP | **OK** — `brandingcentresca`, 14 projects |
> | Figma | MCP | **Degraded** — starter tier, unchanged; see MEDIUM-3 |
> | Next.js / TypeScript | local | **OK** — Node 22.22.2, `tsc --strict` clean on TS 5.9.3 |
> | PostgreSQL | local | **OK** — `psql` 16.13 |
> | Cloudflare | API token | **OK** — `CF_API_TOKEN` verifies `active`, 14 zones visible; see CRITICAL-1 |
> | Backblaze B2 | env credentials | **OK** — factory All-buckets key, cluster `us-east-005`; see CRITICAL-2 |
> | **Browser / E2E** | local | **BLOCKED** — HTTPS navigation fails; see CRITICAL-3 — *resolved later the same day; now **OK** with the launch configuration in `testing/browser-launch.md`* |
>
> The line above — "Browser/E2E testing is viable" — was true of installation and false of function, and no probe at the time distinguished the two. Presence of a binary is not access; the same error the two CRITICAL findings were built on. The CLI sweep is unchanged: all seven remain absent, and `docker` is present.

---

## CRITICAL

### CRITICAL-1 — Cloudflare has no usable capability

> **Update, 2026-08-25 (later the same day).** The Cloudflare Developer Platform connector has since been **authorized**, and its tools are now reachable. The finding stands: authorization did not resolve it, because the product surface was never the right one. Enumerated after authorization, the connector exposes 23 tools — D1 (5), KV (5), R2 (4), Hyperdrive (4), Workers (3), a Pages migration guide, and documentation search. **None manage zones or DNS records**; a targeted search for zone and DNS tooling returned only D1, Hyperdrive, and documentation search. `CF_API_TOKEN` is still absent and no Cloudflare CLI is installed.
>
> Cloudflare's MCP catalog has no zone-management server — DNS Analytics is read-only telemetry, not record CRUD — so **the remedy is an API token, not a different connector**: a `CF_API_TOKEN` scoped to `Zone:Read` + `DNS:Edit`, exposed to the session. The `railway-to-cloudflare` skill independently assumes this path, specifying DNS records created "via the API".
>
> A second consequence: **R2 is now one call away.** It is object storage, and with B2 blocked it presents as an obvious substitute for images. It is not one. Section 3 makes Backblaze B2 canonical and `stack-governance` requires explicit authorization before a core technology is swapped.

> **Provenance note, 2026-08-27.** "No `CF_API_TOKEN`" is accurate but reads here as a defect. It is not: the factory builds from nothing and no Cloudflare token has ever been created for it. The required permissions and scope are now specified in `image-storage/cloudflare-tokens.md`, and creating it is step 2 of `factory-setup.md`.

The only Cloudflare connector installed is **"Cloudflare Developer Platform"** (compute, storage, AI — i.e. Workers/R2/AI Gateway). It is the wrong product surface: the mandatory stack needs **DNS zone and edge management**, which that connector does not provide.

No `CF_API_TOKEN` or equivalent exists in the environment. No `wrangler` or `cloudflared` CLI is installed.

**Blocks:**
- `domain-provisioning` — steps 1–11 in full; the skill opens with "inspect Cloudflare zones"
- `CLAUDE.md` §9 Domain Standard — steps 2, 3, 7, 8
- `project-bootstrap` — Phase 2 (Cloudflare configuration), Phase 7
- `wordpress-migration` — Phase 8 production cutover
- `production-deployment` — step 11 (verify Cloudflare)

**Remedy:** connect a Cloudflare connector with **Zone/DNS scope** and enable it in-chat, or supply a scoped `CF_API_TOKEN` with `Zone:Read` + `DNS:Edit`. Until then, no project can be given a working domain.

> **RESOLVED, 2026-08-28.** The remedy has been applied. `CF_API_TOKEN` is present in the session; `GET /user/tokens/verify` returns `success: true`, `status: active`; `GET /zones` returns **14 zones** — 12 `active`, 2 `pending` (`crystiq.ca`, `northstar.com`). Zone inspection, DNS record management and the Railway custom-domain attachment are all reachable. "Until then, no project can be given a working domain" no longer holds, and the domain stages of `domain-provisioning`, `CLAUDE.md` §9, `build-phases`, `wordpress-migration` and `production-deployment` are unblocked.
>
> **What stands.** The connector diagnosis was correct and remains correct: the Cloudflare Developer Platform connector still exposes no zone or DNS tooling, so DNS work goes through the REST API with this token — the path `domain-provisioning` and `railway-to-cloudflare` already specify. Nothing about the connector changed; the remedy was never a different connector.
>
> **The R2 temptation has receded.** `r2_buckets_list` now returns `403 / 10042 — "Please enable R2 through the Cloudflare Dashboard."` R2 is no longer one call away, it is one dashboard action away. The governance point is unaffected by the difficulty: §3 makes B2 canonical, and with B2 now working (CRITICAL-2) the substitution has no motive either.

### CRITICAL-2 — Backblaze B2 is misconfigured, and there is no MCP server

> **Correction, 2026-08-25 (later the same day).** The finding below is **wrong about the cause**, and the original probe was not sufficient to establish it. The credentials are valid. They were tested only against the S3 endpoint named in `B2_ENDPOINT`, and B2 application keys are cluster-bound: a valid key presented to the wrong cluster returns `InvalidAccessKeyId`, which is indistinguishable from a revoked key. The cluster-agnostic `b2_authorize_account` endpoint — which should have been the first call — reports the account's real S3 URL as `https://s3.us-east-005.backblazeb2.com`, while the environment points at `us-west-004`.
>
> Confirmed against the corrected endpoint: `ListObjectsV2` on `theteslawrapshop-media` returns **HTTP 200** and real objects. The same key against `us-west-004` returns "key is not valid"; against `us-east-005` it returns "not entitled" for a whole-account listing — recognised, but scoped. The key carries `writeBuckets` yet is restricted to the single bucket `theteslawrapshop-media`, so the restriction overrides the capability.
>
> **Two separate problems, only one of them a credential problem:**
>
> 1. **Configuration.** `B2_ENDPOINT`, `B2_REGION` and `B2_PUBLIC_BASE_URL` name the wrong cluster. Correcting them to `us-east-005` / `f005` makes the existing key work immediately.
> 2. **Scope.** The key is a per-project key restricted to one bucket. It cannot provision a new project, whatever the endpoint. A factory-level key with **All buckets** access is still required, and that part of the finding stands.
>
> Also: `B2_BUCKET` and `B2_PUBLIC_BASE_URL` should not be factory-level environment variables at all. They are per-project values, and a global default pointing at one client's bucket risks writing another client's images into it.
>
> **Method note.** The original probe checked one endpoint and concluded the credential was dead. A capability probe must establish *what* failed before concluding *why* — `mcp-discovery` says to prefer a probe that proves access, and this is the counterexample showing that a single failing probe proves nothing about the cause.

> **Provenance correction, 2026-08-27.** The correction above is right that the credential was valid and wrong about whose credential it was. `B2_ENDPOINT`, `B2_REGION`, `B2_BUCKET`, `B2_PUBLIC_BASE_URL`, and the key itself were **left in the session by unrelated tooling** — the `theteslawrapshop-media` bucket belongs to another project entirely. The factory had never been given a Backblaze credential of its own and still has not been.
>
> So there is nothing here to fix. Retargeting those variables at `us-east-005` would have pointed the factory at another project's account and broken the system that owns them. The remedy is to create a factory-level All-buckets key and read no other `B2_*` variable — the cluster is then discovered per run from `b2_authorize_account`, because it is a property of whichever account the key belongs to rather than a constant worth recording anywhere.
>
> **Second method note.** The first probe concluded a dead credential from one failed call. The second concluded a misconfiguration from a corrected one. Both skipped the prior question — *whose credential is this?* — and an environment variable answers that question for nobody. `mcp-discovery` now treats a variable the factory did not set as evidence of another system, not of its own configuration. Setup is `factory-setup.md`.

There is **no Backblaze MCP connector**. The only access path is environment variables, and against the configured endpoint they appear to fail authentication:

```text
B2_ENDPOINT           https://s3.us-west-004.backblazeb2.com
B2_REGION             us-west-004
B2_BUCKET             theteslawrapshop-media
B2_PUBLIC_BASE_URL    https://f004.backblazeb2.com/file/theteslawrapshop-media
B2_KEY_ID             005f…  (25 chars)
B2_APP_KEY            K005…  (31 chars)
```

Read-only `ListBuckets` against the S3-compatible endpoint returns:

```text
HTTP 403  InvalidAccessKeyId — "The key '005f…' is not valid"
```

A `HEAD` on the public base URL returns **404**. The agent proxy reports `recentRelayFailures: []`, so the rejection came from Backblaze itself, not from proxy interference — ~~the credential is genuinely dead or revoked.~~

**This conclusion was wrong.** The rejection was genuine and did come from Backblaze, but it means the key was presented to the wrong cluster, not that it is invalid. See the correction above.

Separately, these credentials are **project-scoped** (a single bucket belonging to `theteslawrapshop`), not factory-level. Even if valid, they could not serve a new project.

**Blocks:**
- `CLAUDE.md` §3 Image Storage Standard — in its entirety
- `project-bootstrap` — Phase 2, Phase 5 (image handling)
- `wordpress-migration` — Phase 4 (media migration)
- `security` skill — the entire Backblaze section is unverifiable
- `testing` — "upload image" / "retrieve image" browser checks

**Remedy:** issue a factory-level B2 application key with bucket-create rights and expose it to the session; ideally add a Backblaze MCP server so access is tool-mediated rather than raw-credential.

> **RESOLVED, 2026-08-28.** A factory-level key now exists. `b2_authorize_account` — called first, cluster-agnostic, as `service-map.json` prescribes — returns the account's S3 URL as `https://s3.us-east-005.backblazeb2.com`, **29 capabilities**, and **no bucket restriction**. This is the All-buckets provisioning key the finding asked for. Bucket creation and per-project key issuance are unblocked, and with them §3, the `image-storage` skill, the media phase of `wordpress-migration`, and the image checks in `testing`.
>
> The cluster was discovered, not assumed, and is deliberately not recorded here: it is a property of whichever account holds the key, which is exactly why `service-map.json` forbids hardcoding it.
>
> **The provenance rule held under test.** `B2_ENDPOINT` and `B2_REGION` are still present in the session. Per `service-map.json` they are neither factory variables nor factory business — another system's, not to be read and not to be corrected — so this probe did not read them, and authorization succeeded without them. Their continued presence is not a defect and needs no action. This is the first probe to reach a working B2 configuration by ignoring environment variables rather than trusting them, which is the correction of 2026-08-27 working as designed.
>
> Still open, and unchanged: there is **no Backblaze MCP connector**. Access remains raw-credential over the S3 and B2 native APIs.

### CRITICAL-3 — Chromium cannot complete HTTPS connections (added 2026-08-28)

*Not part of the 2026-08-25 audit. Found during the 2026-08-28 re-verification, in a capability the original matrix recorded as viable.*

Chromium launches and renders local content correctly. It loads plain HTTP. It cannot load HTTPS.

```text
http://example.com                 loads
https://example.com                net::ERR_CONNECTION_RESET
https://www.brandingcentres.com    net::ERR_CONNECTION_RESET
```

Every host tested returns 200 to `curl` over the same proxy, so this is specific to Chromium's TLS path, not to egress or to any host.

**Ruled out, each by a probe rather than by inference:**

| Hypothesis | Probe | Result |
|---|---|---|
| Certificate not trusted | `ignoreHTTPSErrors: true` | no change — the reset precedes cert validation |
| Proxy refuses the tunnel | `curl -x $HTTPS_PROXY` | `HTTP/1.1 200 Connection Established` to the same host |
| Proxy misrouting | with proxy vs. direct | identical failure both ways |
| Playwright/Chromium mismatch | pinned `executablePath` | browser launches and renders; build 1194 installed, 1.55 wants 1193, 1.62 wants 1234 |
| Host-specific block | 3 hosts via `curl` | all 200 |

The proxy's `recentRelayFailures` logs only Chromium's own `clients2.google.com` telemetry, never a failed CONNECT for the navigation target.

TLS verification was **not** disabled to work around this. It is prohibited, and the `ignoreHTTPSErrors` probe above shows it would not have worked regardless — the connection is reset before certificates are evaluated.

**Blocks:**
- `CLAUDE.md` §13 — the post-deployment list in full: homepage, authentication, primary user flow, image upload and retrieval, responsive behavior
- `CLAUDE.md` §15 — "critical user flows work" cannot be established, so no project can be reported complete under the standard as written
- `testing` — every browser check against a deployed site
- `production-deployment` — step 13, browser testing of critical functionality
- `autonomous-provisioning` — the browser-verification stage, which should be marked `blocked` rather than `failed`; per `self-repair` a blocked stage has no repair and needs the access granted

**Partial mitigation.** `curl` reaches every deployed site and covers status codes, headers, redirects, SSL validity and response bodies — enough to verify that a deployment is live and correctly certificated. It cannot verify rendering, client-side behavior, authentication flows or responsive layout. Local HTTP dev servers remain fully browser-testable, so the gap is specific to deployed HTTPS.

**Remedy:** restore Chromium's HTTPS egress in the execution environment. Until then, treat the browser stage as `blocked`, verify deployments by `curl` as far as that reaches, and state plainly in any completion report which §13 checks were not performed — §15 does not permit reporting a project complete while they are outstanding.

> **RESOLVED, 2026-08-28 (later the same day).** Root-caused and fixed in-repo. The remedy above — "restore Chromium's HTTPS egress in the execution environment" — was wrong about where the fix lay: nothing about the environment needed to change.
>
> **Root cause.** A logging TCP relay placed in front of the proxy captured both conversations. The `CONNECT` succeeds and the proxy answers `200 Connection Established`; Chromium then sends its ClientHello and the proxy returns **nothing at all**. Decoding both ClientHellos side by side gives the difference: Chromium's TLS 1.3 hello carries a **~250-byte ECH (Encrypted Client Hello) GREASE extension**, plus GREASE cipher, group and version values, that curl never sends. The proxy re-terminates TLS and does not tolerate it. Size was ruled out along the way — curl's 517-byte hello succeeds where Chromium's 563-byte hello fails, and the working TLS 1.2 hello is 198 bytes.
>
> **Fix.** Launch Chromium with `--ssl-version-max=tls1.2`, which produces a hello with no ECH extension. Verified against `example.com`, `www.brandingcentres.com`, `railway.app` and `supabase.com` — all HTTP 200, fully rendered, screenshot captured. Documented in `testing/browser-launch.md`, with pointers added to `testing/SKILL.md` and `production-deployment/SKILL.md` so every browser check in the factory picks it up. §13 and §15 browser verification are restored.
>
> **TLS verification is still on, and was never disabled.** `expired.badssl.com` is rejected with `ERR_CERT_DATE_INVALID` under the fix, which is the check that proves it. No Chromium flag removes ECH while keeping TLS 1.3: the `EncryptedClientHello` feature flag and the `PostQuantumKeyAgreementEnabled` enterprise policy were both tried against a captured ClientHello and neither removed the extension.
>
> **Two claims in the finding above are wrong and are corrected here, not rewritten.**
>
> 1. ~~"It loads plain HTTP."~~ It does not. `http://example.com` returned HTTP 200 with an empty title because the body was the proxy's own error page — *"agent-proxy relay: this proxy only accepts HTTPS CONNECT tunnels."* The probe asserted on the status code and never read the body. **Chromium had no working egress at all**, not "HTTP but not HTTPS."
> 2. ~~"Proxy misrouting — identical failure both ways."~~ The identical error code was a coincidence, not evidence. Pointing Chromium at a deliberately dead proxy returns `ERR_PROXY_CONNECTION_FAILED`, which proves the proxy setting *was* being honored all along. Two failures sharing an error code are not the same failure.
>
> **A third method note, then.** Both errors have one shape: an assertion weak enough to pass for the wrong reason. A status code is not content, and an error code is not a cause. The relay resolved in one run what six rounds of flag-guessing had not, because it stopped asking *which setting fixes this* and started asking *what is actually on the wire* — the same move CRITICAL-2's method notes describe, arrived at again the long way.
>
> **Environment note, worth knowing before the next diagnosis.** The proxy's `__agentproxy/status` endpoint reports `"port": 44433` while the proxy actually listens on the port named in `HTTPS_PROXY` (33209 this session). A relay pointed at the reported port gets `ECONNREFUSED`. Trust `$HTTPS_PROXY`, not the status field.

---

## HIGH

### HIGH-1 — Vercel is connected, enabled, and write-capable

`CLAUDE.md` §2 explicitly prohibits Vercel as application hosting. The Vercel connector is nonetheless **connected and enabled in chat**, exposing `deploy_to_vercel`, `create_git_project`, `buy_domain`, `buy_pro`, and `buy_credits` — deployment *and* purchasing.

Governance currently depends on Claude declining to use tools it can see. Enforcement should not rest on restraint when removal is available.

**Remedy:** disable the Vercel connector for this workspace, or add a `PreToolUse` hook denying `mcp__Vercel__*`.

> **Unchanged, 2026-08-28. Still open.** The Vercel connector remains enabled and write-capable; `deploy_to_vercel`, `create_git_project`, `buy_domain`, `buy_pro` and `buy_credits` are all still reachable. Note that `.claude/hooks/` is no longer empty and `settings.json` now registers `PreToolUse` hooks (see MEDIUM-2), so the second half of this remedy — a hook denying `mcp__Vercel__*` — is now a small addition to existing wiring rather than new infrastructure. It has not been made.

### HIGH-2 — No registrar in the mandatory stack; GoDaddy access is search-only

`CLAUDE.md` §9 step 5 requires determining a parent domain when the requested one does not exist, but the standard names **no registrar** among the eight mandatory components. The GoDaddy connector is authenticated but exposes only `domains_check_availability` and `domains_suggest` — it can price a domain and cannot buy or configure one.

The new-domain path therefore terminates at "we confirmed it's available." Note this also collides with §11, which permits asking only when information is unavailable — here the *capability*, not the information, is missing.

**Remedy:** name the registrar in §1 and either grant registrar write access or declare domain purchase a human-approval step (consistent with §11's financial-commitment clause).

> **Unchanged, 2026-08-28. Still open.** GoDaddy still exposes only `domains_check_availability` and `domains_suggest`, and `CLAUDE.md` §1 still names no registrar. The new-domain path still terminates at "we confirmed it's available."
>
> One consequence has sharpened rather than eased: with CRITICAL-1 resolved, the *existing*-domain path is now fully executable across 14 zones, so the registrar gap is the only remaining break in §9 — and it is now the sole reason a domain workflow can fail for want of capability rather than for want of a decision.

---

## MEDIUM

### MEDIUM-1 — The two most distinctive rules have no skill
`CLAUDE.md` §3 (Backblaze for images, Supabase for metadata) and §6 (Figma as design source of truth) are the rules most likely to be violated by default model behavior — the untrained instinct is Supabase Storage and an invented design system. Neither has a procedural skill; both exist only as prose in `CLAUDE.md`. Recommend `image-storage` and `figma-implementation` skills.

> **Half resolved, 2026-08-28.** `image-storage` now exists as a full skill with a `cloudflare-tokens.md` reference, and `/backblaze` invokes it — §3 has its procedure. **§6 still does not.** No Figma skill exists in `.claude/skills/`, so "Figma is the design source of truth" remains prose only, and it is the half whose default-behavior failure mode — inventing a design system — is silent rather than loud. MEDIUM-3 compounds it: the starter tier may not support the inspection §6 assumes, and that has still not been tested against a real file.

### MEDIUM-2 — No hooks; enforcement is advisory only
`.claude/hooks/` is empty. Hooks are the only layer the *harness* enforces rather than the model electing to follow. §13 (testing) and §12 (production safety) are consequently honour-system. At minimum: a `PostToolUse` hook running typecheck/lint on edit, and a `PreToolUse` guard on destructive database and storage operations.

> **RESOLVED, 2026-08-28.** `.claude/hooks/` now holds `validate-secrets.sh`, `pre-deploy.sh` and `validate-stack.sh`, and — the part that matters — `.claude/settings.json` registers them: the first two on `PreToolUse`, `validate-stack.sh` on `PostToolUse`. Scripts on disk without registration would have left this finding open, since an unregistered hook never runs; the registration is present, so §12 and §13 now have a harness-enforced layer under them. The hooks' *coverage* was not audited here, only their existence and wiring.

### MEDIUM-3 — Figma is on the starter tier
Authenticated as `zeynep@brandingcentres.com`, plan `zeynep's team`, **tier `starter`**. Full design-context extraction (Dev Mode surfaces, variables, code connect) generally requires a paid seat. §6 assumes rich inspection. Verify against a real file before a project depends on it.

### MEDIUM-4 — No `.gitignore`
The control repository has none. `CLAUDE.md` §12 and README §7 both forbid committing secrets; nothing mechanically prevents it.

> **RESOLVED, 2026-08-28.** `.gitignore` is present and tracked, opening with a secrets block (`.env`, `.env.*` with an `!.env.example` exception, `*.pem`). It is now reinforced by the `validate-secrets.sh` `PreToolUse` hook noted in MEDIUM-2.

### MEDIUM-5 — `templates/` is empty
Every `/new-project` run scaffolds from zero, which makes stack drift likelier with each project and slows bootstrap. A canonical Next.js + TypeScript + Supabase + B2 starter is the highest-leverage missing artifact after the two credential fixes.

> **Unchanged, 2026-08-28. Still open.** `templates/` still holds only `.gitkeep`. The finding called this "the highest-leverage missing artifact after the two credential fixes" — both of those fixes have now landed, so by the audit's own ranking this is the top remaining build item.

---

## LOW

- **LOW-1** — No naming convention defined. Existing Railway projects carry auto-generated names (`precious-empathy`, `amused-bravery`, `merry-success`) alongside deliberate ones (`Rotary.BrandingCentres.com`). §10 step 2 says "determine project name" without saying how.
- **LOW-2** — No command wrappers for `testing`, `security`, or `production-deployment`; those skills fire only on inferred relevance. Explicit `/test`, `/security`, `/deploy` commands would make them summonable.
- **LOW-3** — `psql` client is 16.13 against PG 17 servers. Compatible in practice; worth knowing before using client-side tooling.
- **LOW-4** — Pre-existing estate is unaccounted for: 4 Supabase projects and 13 Railway projects already exist. The standard has no rule for adopting, auditing, or retiring projects that predate it.

> **Unchanged in substance, larger in size, 2026-08-28.** The estate is now **5 Supabase projects** (`northstar-roofing` added, all `ACTIVE_HEALTHY`) and **14 Railway projects**, across **14 Cloudflare zones**. Still no adoption, audit or retirement rule. The count grew by one project on each platform in three days while the governing rule remained unwritten, which is the argument for writing it: this finding gets more expensive to act on the longer it stands.

---

## Recommended order of work

1. Restore **Cloudflare** DNS-scoped access — unblocks the most workflows (CRITICAL-1)
2. Correct the **Backblaze B2** cluster settings, then issue a factory-level key with All-buckets access — unblocks the image standard (CRITICAL-2)
3. Disable **Vercel**, or hook-deny it (HIGH-1)
4. Resolve the **registrar** question in §1 (HIGH-2)
5. Add **hooks** for typecheck/lint and destructive-operation guards (MEDIUM-2)
6. Write the **`image-storage`** and **`figma-implementation`** skills (MEDIUM-1)
7. Build the **starter template** (MEDIUM-5)
8. Add **`.gitignore`** (MEDIUM-4)

Items 1 and 2 are prerequisites for any end-to-end project. Items 3–8 are hardening and can proceed in parallel.

> **Re-ordered, 2026-08-28.** Items 1, 2, 5 and 8 are done; item 6 is half done (`image-storage` written, Figma not). The remaining list, re-ranked:
>
> 1. Restore **Chromium HTTPS egress** — the only thing now standing between a deployed project and a §15-compliant completion report (CRITICAL-3)
> 2. Build the **starter template** — top build item by the audit's own ranking, now that the credential fixes it was ranked behind have landed (MEDIUM-5)
> 3. Disable **Vercel**, or hook-deny it — now a small addition to registered hook wiring rather than new infrastructure (HIGH-1)
> 4. Resolve the **registrar** question in §1 — the last capability gap in §9 (HIGH-2)
> 5. Write the **Figma** skill, and first test starter-tier inspection against a real file (MEDIUM-1, MEDIUM-3)
> 6. Write the **estate rule** for pre-existing projects (LOW-4)
>
> The shape of the list has changed. Items 1 and 2 of the original were access the factory did not have; the top item now is access the factory *had*, or was recorded as having, and does not. Everything below it is work the factory can do for itself.

> **Re-ordered again, 2026-08-28 (later the same day).** Item 1 is done. The list is now, in full:
>
> 1. Build the **starter template** (MEDIUM-5)
> 2. Disable **Vercel**, or hook-deny it (HIGH-1)
> 3. Resolve the **registrar** question in §1 (HIGH-2)
> 4. Write the **Figma** skill, after testing starter-tier inspection against a real file (MEDIUM-1, MEDIUM-3)
> 5. Write the **estate rule** for pre-existing projects (LOW-4)
>
> No remaining item is blocked on access. Every one is work the factory can now do for itself, which is the first time that has been true since the audit opened.

---

## Method

Repository: `git ls-files`, full tree walk, frontmatter extraction across all tracked markdown, commit history review.
Capability probes, all read-only: `get_me` (GitHub), `list_organizations` + `list_projects` (Supabase), `whoami` + `list-projects` (Railway), `whoami` (Figma), `ListConnectors` (installed connector inventory), SigV4-signed `ListBuckets` and public `HEAD` (Backblaze), agent-proxy status check, CLI availability sweep, environment-variable name enumeration.

No credential values are recorded in this document. No external state was created or modified.

> **Re-verification method, 2026-08-28.** Read-only throughout; no resource created, modified or deleted on any platform.
>
> Repository: tree walk, hook and `settings.json` inspection, skill and command enumeration, `git ls-files` (38 tracked files, 54 commits, branch `claude/test-environment-bdwjft`, clean tree).
>
> Capability probes: `get_me` (GitHub); `list_organizations` + `list_projects` (Supabase); `whoami` + `list-workspaces` (Railway); `whoami` (Figma); `GET /user/tokens/verify` and `GET /zones` (Cloudflare); `r2_buckets_list` (Cloudflare Developer Platform, to confirm the connector surface); `b2_authorize_account` (Backblaze, cluster-agnostic, called first); proxy status via `__agentproxy/status`; `curl` reachability across three hosts; CLI availability sweep; environment-variable name enumeration.
>
> Browser: a four-trial matrix over Chromium — proxy vs. direct, `ignoreHTTPSErrors` on vs. off, launch-option vs. `--proxy-server` arg — plus an HTTP-vs-HTTPS isolation run and a manual `curl -x` CONNECT against the same host, and a Playwright version sweep (1.55 / 1.57 / 1.62) against the installed Chromium build 1194.
>
> Toolchain: `npm install` and `npx tsc --noEmit --strict` on a scratch TypeScript file, in the session scratchpad, outside the repository.
>
> **Two method notes carried forward.** First: the browser probe was designed to falsify each hypothesis with its own test rather than to confirm the first plausible cause — the practice CRITICAL-2's two method notes were written to establish. Second, and the reason CRITICAL-3 exists at all: the original matrix inferred browser capability from the presence of an installed binary. Installation is not access. Every entry in the re-verified matrix above was probed by exercising the capability, not by observing that its tooling was present.
>
> One environment-variable name check was initially run as `CLOUDFLARE*`, which does not match `CF_API_TOKEN` and briefly indicated the token was absent. Corrected in the same pass by verifying against the live API rather than against the environment. Recorded because it is the same class of error as the two originals — a probe whose negative result was nearly read as a finding.
