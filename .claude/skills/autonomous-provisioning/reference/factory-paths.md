# Factory paths

Two different kinds of file live under `.factory/`, and they resolve from
different roots. Conflating them is what breaks a global install.

| | Templates | State |
|---|---|---|
| Files | `service-map.json`, `provisioning-plan.json`, `attach-domain-plan.json` | `state.json`, `capabilities.json` |
| Belong to | the factory | one run, in the project being built |
| Access | read-only | written continuously |
| Root | the **factory root** | the **project root** |

A template is the same for every project. State describes one build of one
project and never leaves it.

## Resolving the factory root

Use the first of these that exists and contains `service-map.json`:

1. `$FACTORY_HOME`
2. `~/.claude/factory/` — a global install, where the factory is available in
   every session regardless of directory
3. `.factory/` under the project root — a project-local install, which is also
   the case when the control repository itself is the working directory

If none of them qualifies, the factory is not installed correctly. Report that
and stop. Do not fall back to a default service list and do not infer one from
the connected MCP servers: the service map declares what is *required*, so a run
without it cannot tell a service that is legitimately absent from one that is
missing. That is the distinction Phase 2a exists to make.

## Resolving the project root

`$CLAUDE_PROJECT_DIR`, or the current working directory when it is unset. State
is written to `<project root>/.factory/`, created if absent.

This holds even when the factory root is elsewhere. A global install reads
`~/.claude/factory/provisioning-plan.json` and writes
`./.factory/state.json` into the client project.

## When both roots are the same

Working inside the control repository, the factory root and the project root
both resolve to its `.factory/`. Nothing special is needed: the two sets of
filenames are disjoint, so state never overwrites a template, and
`.gitignore` already excludes `state.json` and `capabilities.json` while
keeping the templates versioned.

## Referring to paths in the rest of the factory

Written as `<factory>/service-map.json` and `<project>/.factory/state.json`.
A bare `.factory/...` is ambiguous and should not be used.
