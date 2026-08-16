---
summary: "Install the official WeCom plugin and find its versioned setup documentation"
read_when:
  - You want to connect GoodClaw to WeCom
  - You need the supported WeCom plugin and its setup documentation
title: "WeCom"
---

GoodClaw exposes WeCom through the external
`@wecom/wecom-goodclaw-plugin` package maintained by the Tencent WeCom team.
The plugin is listed in GoodClaw's official channel catalog but is not bundled
with the core install.

## Install

```bash
goodclaw channels add --channel wecom
goodclaw gateway restart
goodclaw channels status --channel wecom
```

The GoodClaw catalog installs an exact version of
`@wecom/wecom-goodclaw-plugin`.

## Configure

WeCom credentials, connection modes, callback routes, and access-control
behavior belong to the external plugin and can change independently of
GoodClaw. Follow the
[package documentation](https://www.npmjs.com/package/@wecom/wecom-goodclaw-plugin)
for the installed release before configuring the channel.

When upgrading the plugin independently, keep using the documentation for the
installed version.
