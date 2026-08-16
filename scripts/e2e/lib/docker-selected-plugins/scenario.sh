#!/usr/bin/env bash
set -euo pipefail

export HOME=/tmp/goodclaw-docker-selected-plugins
export GOODCLAW_STATE_DIR="$HOME/.goodclaw"
export GOODCLAW_CONFIG_PATH="$GOODCLAW_STATE_DIR/goodclaw.json"
export GOODCLAW_DISABLE_BUNDLED_SOURCE_OVERLAYS=1

mkdir -p "$GOODCLAW_STATE_DIR"
node --input-type=module <<'NODE'
import fs from "node:fs";

const entries = Object.fromEntries(
  ["clickclack", "slack", "msteams"].map((id) => [id, { enabled: true }]),
);
fs.writeFileSync(
  process.env.GOODCLAW_CONFIG_PATH,
  `${JSON.stringify({ plugins: { entries } }, null, 2)}\n`,
  { mode: 0o600 },
);
NODE

for plugin_id in clickclack slack msteams clawrouter; do
  node /app/goodclaw.mjs plugins inspect "$plugin_id" --runtime --json \
    >"/tmp/goodclaw-${plugin_id}-inspect.json"
done

node /goodclaw-e2e/assertions.mjs
