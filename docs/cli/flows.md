---
summary: "Redirect: flow commands live under `goodclaw tasks flow`"
read_when:
  - You encounter `goodclaw flows` in older docs or release notes
  - You want a quick TaskFlow inspection reference
title: "Flows (redirect)"
---

# `goodclaw tasks flow`

There is no top-level `goodclaw flows` command. Durable TaskFlow inspection lives under `goodclaw tasks flow`.

## Subcommands

```bash
goodclaw tasks flow list   [--json] [--status <name>]
goodclaw tasks flow show   <lookup> [--json]
goodclaw tasks flow cancel <lookup>
```

| Subcommand | Description                | Arguments / options                                                                   |
| ---------- | -------------------------- | ------------------------------------------------------------------------------------- |
| `list`     | List tracked TaskFlows.    | `--json` machine-readable output; `--status <name>` filter (see status values below). |
| `show`     | Show one TaskFlow.         | `<lookup>` flow id or owner key; `--json` machine-readable output.                    |
| `cancel`   | Cancel a running TaskFlow. | `<lookup>` flow id or owner key.                                                      |

`<lookup>` accepts either a flow id (returned by `list` / `show`) or the flow's owner key (the stable identifier the owning subsystem uses to track the flow).

### Status filter values

`--status` on `list` accepts one of: `queued`, `running`, `waiting`, `blocked`, `succeeded`, `failed`, `cancelled`, `lost`.

## Examples

```bash
goodclaw tasks flow list
goodclaw tasks flow list --status running
goodclaw tasks flow list --json
goodclaw tasks flow show flow_abc123
goodclaw tasks flow show flow_abc123 --json
goodclaw tasks flow cancel flow_abc123
```

For TaskFlow concepts and authoring, see [TaskFlow](/automation/taskflow). For the parent `tasks` command, see [tasks CLI reference](/cli/tasks).

## Related

- [CLI reference](/cli)
- [Automation](/automation)
- [TaskFlow](/automation/taskflow)
