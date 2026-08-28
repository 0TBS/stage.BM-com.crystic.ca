# Installing the factory

Two modes. The difference is not convenience — it decides whether the factory
fires when you are working on a client project.

| | Project-local | Global |
|---|---|---|
| Lives in | this repository's `.claude/` | `~/.claude/` |
| Applies in | this directory only | every session, any directory |
| Setup | clone and run `claude` | copy files, merge hook config |
| Suits | reading or editing the factory itself | building client sites |

The factory exists to build *other* repositories, so **global is the working
install**. Project-local is how you work on the factory.

Either way, installing the files is only half of it. The factory also needs two
credentials of its own, created by hand once — see `factory-setup.md`.

A detail that makes this concrete: `validate-stack.sh` checks the `package.json`
of the project you are in. Run `claude` from the control repository and there is
no `package.json`, so the hook exits 0 and checks nothing. The stack is only
enforced when Claude is running *in the client project*, with the factory
installed globally.

---

## Project-local

```bash
git clone https://github.com/0TBS/EthansClaudeEngineeringSystem
cd EthansClaudeEngineeringSystem
claude
```

`CLAUDE.md`, the skills, the commands and the hooks all load from `.claude/`.
Nothing to configure.

---

## Global

### 1. Copy the files

macOS and Linux:

```bash
git clone https://github.com/0TBS/EthansClaudeEngineeringSystem ~/factory
cd ~/factory

mkdir -p ~/.claude/skills ~/.claude/commands ~/.claude/hooks
cp -R .claude/skills/.   ~/.claude/skills/
cp -R .claude/commands/. ~/.claude/commands/
cp -R .claude/hooks/.    ~/.claude/hooks/
chmod +x ~/.claude/hooks/*.sh
cp -R .factory           ~/.claude/factory
```

Windows PowerShell:

```powershell
git clone https://github.com/0TBS/EthansClaudeEngineeringSystem "$env:USERPROFILE\factory"
Set-Location "$env:USERPROFILE\factory"

$dst = "$env:USERPROFILE\.claude"
New-Item -ItemType Directory -Force -Path "$dst\skills","$dst\commands","$dst\hooks" | Out-Null

Copy-Item ".claude\skills\*"   "$dst\skills\"   -Recurse -Force
Copy-Item ".claude\commands\*" "$dst\commands\" -Recurse -Force
Copy-Item ".claude\hooks\*"    "$dst\hooks\"    -Force
Copy-Item ".factory"           "$dst\factory"   -Recurse -Force
```

`~/.claude/factory/` is the second candidate in the factory-root resolution
order, so the templates are found with no further configuration. See
`.claude/skills/autonomous-provisioning/reference/factory-paths.md`.

### 2. Merge the hooks into `~/.claude/settings.json`

**Merge — do not overwrite.** That file is likely to already hold permissions,
MCP servers and hooks of your own. Back it up first, add these three entries to
the existing `hooks` arrays, and leave everything else alone.

```bash
cp ~/.claude/settings.json ~/.claude/settings.json.bak
```

The paths must be absolute, because `$CLAUDE_PROJECT_DIR` points at the client
project under a global install, not at the factory:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "bash \"$HOME/.claude/hooks/validate-secrets.sh\"",
            "if": "Bash(git commit*)",
            "timeout": 15,
            "statusMessage": "Checking staged changes for secrets..."
          },
          {
            "type": "command",
            "command": "bash \"$HOME/.claude/hooks/pre-deploy.sh\"",
            "if": "Bash(railway*)",
            "timeout": 900,
            "statusMessage": "Running pre-deployment validation..."
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "bash \"$HOME/.claude/hooks/validate-stack.sh\"",
            "timeout": 15,
            "statusMessage": "Validating mandatory stack..."
          }
        ]
      }
    ]
  }
}
```

The scripts still read `$CLAUDE_PROJECT_DIR` internally to find the
`package.json` and the staged diff they inspect. That is intended: the script
lives with the factory, the files it checks live with the project.

On Windows, replace `$HOME` with the literal profile path, forward-slashed and
quoted — `bash "C:/Users/Your Name/.claude/hooks/validate-stack.sh"`. The quotes
matter if your username contains a space. `bash` must be on `PATH`; Git for
Windows provides it.

Confirm the file is still valid JSON:

```bash
python3 -m json.tool ~/.claude/settings.json > /dev/null && echo ok
```

```powershell
Get-Content "$env:USERPROFILE\.claude\settings.json" -Raw | ConvertFrom-Json | Out-Null; "ok"
```

### 3. Decide about `CLAUDE.md`

Copying `CLAUDE.md` to `~/.claude/CLAUDE.md` makes the standard apply to
**every** repository you open, including ones that have nothing to do with
client sites. That is a real choice, not a formality:

- Building client sites all day → copy it.
- Mixed work on your machine → leave it out and copy `CLAUDE.md` into each
  client project instead, where it belongs to that project's history.

### 4. Check for name collisions

The commands are `build`, `domain`, `backblaze`, `new-project` and
`migrate-wordpress` — generic enough to collide with an installed plugin. If
`~/.claude/plugin.json` or `~/.claude/marketplace.json` exists, read what they
declare before copying.

### 5. Provision the credentials

Copying files does not give the factory access to anything. Two credentials are
created by hand — a Backblaze All-buckets key and a Cloudflare API token — and
`factory-setup.md` is that procedure, including which variables must **not** be
set at factory level and how to spot ones inherited from other tooling.

---

## Verifying

```bash
ls ~/.claude/skills ~/.claude/commands ~/.claude/factory
cd ~/some-client-project && claude
```

Type `/` and confirm the five commands appear. `claude --debug` prints hook
registration and firing if one seems inert.

The end-to-end check is a build in a client project: capability discovery should
read the service map from `~/.claude/factory/service-map.json` and write
`capabilities.json` and `state.json` into `./.factory/` in the client project.
Both halves happening in the right place is the whole point of the split.

---

## Updating

```bash
cd ~/factory && git pull
cp -R .claude/skills/. ~/.claude/skills/
cp -R .claude/commands/. ~/.claude/commands/
cp -R .claude/hooks/. ~/.claude/hooks/
cp -R .factory/. ~/.claude/factory/
```

`cp` overwrites but does not delete, so a skill removed upstream lingers in
`~/.claude/skills/` until you remove it. Compare the two directories after an
update that renames or deletes anything.
