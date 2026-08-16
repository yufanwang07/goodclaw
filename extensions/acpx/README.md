# @goodclaw/acpx

Official ACP runtime backend for GoodClaw.

ACPx lets GoodClaw run external coding harnesses through the Agent Client Protocol while GoodClaw still owns sessions, channels, delivery, permissions, and Gateway state.

## Install

```bash
goodclaw plugins install @goodclaw/acpx
```

Restart the Gateway after installing or updating the plugin.

## What it provides

- ACP-backed agent runtime sessions.
- Plugin-owned session and transport management.
- MCP bridge helpers for GoodClaw tools and plugin tools.
- Static runtime assets used by the ACP process bridge.

## Configure

Use the ACP docs for harness-specific setup, permission modes, and model/runtime selection:

- https://docs.openclaw.ai/tools/acp-agents-setup
- https://docs.openclaw.ai/tools/acp-agents

## Package

- Plugin id: `acpx`
- Package: `@goodclaw/acpx`
- Minimum GoodClaw host: `2026.4.25`
