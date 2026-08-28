# stage.BM-com.crystic.ca

This repository is bootstrapped with the **Autonomous SaaS Factory** engineering
system from [`0TBS/EthansClaudeEngineeringSystem`](https://github.com/0TBS/EthansClaudeEngineeringSystem)
(commit `2d248fc`). No application code has been added yet.

## What is installed

| Path | What it is |
|---|---|
| `CLAUDE.md` | The operating standard — mandatory stack, prohibited substitutions, safety and completion rules. Loaded automatically in every Claude Code session in this repository. |
| `.claude/settings.json` | Hook registration. Without it the hooks never run. |
| `.claude/skills/` | Procedures Claude loads by relevance: provisioning, domains, image storage, testing, security, deployment, self-repair, WordPress migration. |
| `.claude/commands/` | `/build`, `/new-project`, `/migrate-wordpress`, `/domain`, `/backblaze`. |
| `.claude/hooks/` | `validate-stack.sh` (on Edit/Write), `validate-secrets.sh` (before `git commit`), `pre-deploy.sh` (before `railway` commands). |
| `.factory/*.json` | Service map and stage plans the provisioning state machine reads. Run state (`state.json`, `capabilities.json`) is generated per build and gitignored. |
| `docs/factory/` | Upstream install, credential-setup and audit notes, kept for reference. |

This is a **project-local install**: `.claude/` loads where it sits, so the
factory applies to this repository and nowhere else. The hooks resolve their
targets through `$CLAUDE_PROJECT_DIR`, which is this repository, so
`validate-stack.sh` inspects this project's `package.json` once one exists —
the enforcement the upstream README describes as the point of the split.

## Before the first build

Two credentials are created by hand and exposed to the session; copying files
grants no access on its own. See [`docs/factory/factory-setup.md`](docs/factory/factory-setup.md).

- `B2_KEY_ID` / `B2_APP_KEY` — a Backblaze **All-buckets** application key.
- `CF_API_TOKEN` — a Cloudflare token with Zone:Read, DNS:Edit, Transform
  Rules:Edit and Cache Rules:Edit across all zones in the account.

GitHub, Supabase, Railway and Figma are reached through MCP connectors; nothing
to set here beyond authorizing them.

Everything else — database, bucket, service, DNS records — is per-project and
created during a build. Do not set per-project values at factory level.

## Updating the factory

Pull the upstream repository and re-copy `CLAUDE.md`, `.claude/skills/`,
`.claude/commands/`, `.claude/hooks/` and `.factory/*.json`. `cp` overwrites but
does not delete, so compare directories after an update that renames or removes
anything.
