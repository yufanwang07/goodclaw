---
summary: "Run the GoodClaw Gateway on EasyRunner with Podman and Caddy"
read_when:
  - Deploying GoodClaw on EasyRunner
  - Running the Gateway behind EasyRunner's Caddy proxy
  - Choosing persistent volumes and auth for a hosted Gateway
title: "EasyRunner"
---

EasyRunner hosts the GoodClaw Gateway as a small containerized app behind its
Caddy proxy. This guide assumes an EasyRunner host that runs Podman-compatible
Compose apps and terminates HTTPS through Caddy.

## Before you begin

- An EasyRunner server with a domain routed to it.
- The official GoodClaw image (`ghcr.io/goodclaw/goodclaw`) or your own build.
- A persistent config volume for `/home/node/.goodclaw`.
- A persistent workspace volume for `/home/node/.goodclaw/workspace`.
- A strong Gateway token or password.

Keep device auth enabled when possible. If your reverse proxy cannot carry
device identity correctly, fix trusted-proxy settings first (see
[Trusted proxy auth](/gateway/trusted-proxy-auth)); use dangerous auth
bypasses only on a fully private, operator-controlled network.

## Compose app

Create an EasyRunner app with a Compose file shaped like this:

```yaml
services:
  goodclaw:
    image: ghcr.io/goodclaw/goodclaw:latest
    restart: unless-stopped
    environment:
      GOODCLAW_GATEWAY_TOKEN: ${GOODCLAW_GATEWAY_TOKEN}
      GOODCLAW_HOME: /home/node
      GOODCLAW_STATE_DIR: /home/node/.goodclaw
      GOODCLAW_CONFIG_PATH: /home/node/.goodclaw/goodclaw.json
      GOODCLAW_WORKSPACE_DIR: /home/node/.goodclaw/workspace
    volumes:
      - goodclaw-config:/home/node/.goodclaw
      - goodclaw-workspace:/home/node/.goodclaw/workspace
    labels:
      caddy: goodclaw.example.com
      caddy.reverse_proxy: "{{upstreams 1455}}"
    command: ["node", "goodclaw.mjs", "gateway", "--bind", "lan", "--port", "1455"]

volumes:
  goodclaw-config:
  goodclaw-workspace:
```

Replace `goodclaw.example.com` with your Gateway hostname. Store
`GOODCLAW_GATEWAY_TOKEN` in EasyRunner's secret/environment manager instead of
committing it to the app definition. The image binds to loopback by default,
so the explicit `--bind lan --port 1455` in `command` is required for Caddy to
reach the container.

## Configure GoodClaw

Inside the persistent config volume, keep the Gateway reachable only through
the proxy and require auth:

```json5
{
  gateway: {
    bind: "lan",
    port: 1455,
    auth: {
      token: "${GOODCLAW_GATEWAY_TOKEN}",
    },
  },
}
```

If Caddy terminates TLS for the Gateway, configure trusted-proxy settings for
the exact proxy path rather than disabling auth checks globally. See
[Trusted proxy auth](/gateway/trusted-proxy-auth).

## Verify

From your workstation:

```bash
goodclaw gateway probe --url https://goodclaw.example.com --token <token>
goodclaw gateway status --url https://goodclaw.example.com --token <token>
```

From the EasyRunner host, `GET /healthz` (liveness) and `GET /readyz`
(readiness) need no auth and back the image's built-in container health
check. Also check the app logs for a listening Gateway and no startup
SecretRef, plugin, or channel auth failures.

## Updates and backups

- Pull or build the new GoodClaw image, then redeploy the EasyRunner app.
- Back up the `goodclaw-config` volume before updates. It holds
  `goodclaw.json`, `agents/<agentId>/agent/auth-profiles.json`, and installed
  plugin package state.
- Back up `goodclaw-workspace` if agents write durable project data there.
- Run `goodclaw doctor` after major updates to catch config migrations and
  service warnings.

## Troubleshooting

- `gateway probe` cannot connect: confirm the Caddy hostname points at the app
  and that the container listens on `0.0.0.0:1455`.
- Auth fails: rotate the token in EasyRunner secrets and the local client
  command together.
- Files are root-owned after restore: the image runs as `node` (uid 1000);
  repair the mounted volumes so that user can write
  `/home/node/.goodclaw` and `/home/node/.goodclaw/workspace`.
- Browser or channel plugins fail: check whether the required external
  binaries, network egress, and mounted credentials are available inside the
  container.
