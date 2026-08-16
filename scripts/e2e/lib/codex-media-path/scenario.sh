#!/usr/bin/env bash
set -euo pipefail

source scripts/lib/goodclaw-e2e-instance.sh
goodclaw_e2e_eval_test_state_from_b64 "${GOODCLAW_TEST_STATE_SCRIPT_B64:?missing GOODCLAW_TEST_STATE_SCRIPT_B64}"
export GOODCLAW_SKIP_CHANNELS=1
export GOODCLAW_SKIP_GMAIL_WATCHER=1
export GOODCLAW_SKIP_CRON=1
export GOODCLAW_SKIP_CANVAS_HOST=1
export GOODCLAW_SKIP_BROWSER_CONTROL_SERVER=1
export GOODCLAW_SKIP_ACPX_RUNTIME=1
export GOODCLAW_SKIP_ACPX_RUNTIME_PROBE=1
export GOODCLAW_AGENT_HARNESS_FALLBACK=none
export GOODCLAW_CODEX_MEDIA_PATH_APP_SERVER_LOG="/tmp/goodclaw-codex-media-path-app-server.jsonl"

PORT="${PORT:?missing PORT}"
TOKEN="${GOODCLAW_GATEWAY_TOKEN:?missing GOODCLAW_GATEWAY_TOKEN}"
PLUGIN_SPEC="${GOODCLAW_CODEX_MEDIA_PATH_PLUGIN_SPEC:?missing GOODCLAW_CODEX_MEDIA_PATH_PLUGIN_SPEC}"
GATEWAY_LOG="/tmp/goodclaw-codex-media-path-gateway.log"
CLIENT_LOG="/tmp/goodclaw-codex-media-path-client.log"
PLUGIN_INSTALL_LOG="/tmp/goodclaw-codex-media-path-plugin-install.log"
PLUGIN_INSPECT_LOG="/tmp/goodclaw-codex-media-path-plugin-inspect.json"
gateway_pid=""

cleanup() {
  goodclaw_e2e_stop_process "$gateway_pid"
}
trap cleanup EXIT

dump_debug_logs() {
  local status="$1"
  echo "Codex media-path Docker E2E failed with exit code $status" >&2
  goodclaw_e2e_dump_logs "$PLUGIN_INSTALL_LOG" "$PLUGIN_INSPECT_LOG" "$GATEWAY_LOG" "$CLIENT_LOG" "$GOODCLAW_CODEX_MEDIA_PATH_APP_SERVER_LOG"
}
trap 'status=$?; dump_debug_logs "$status"; exit "$status"' ERR

entry="$(goodclaw_e2e_resolve_entrypoint)"
mkdir -p "$GOODCLAW_STATE_DIR" "$GOODCLAW_TEST_WORKSPACE_DIR"
rm -f "$GOODCLAW_CODEX_MEDIA_PATH_APP_SERVER_LOG"

goodclaw_e2e_enable_goodclaw_cli_timeout

echo "Installing Codex plugin: $PLUGIN_SPEC"
goodclaw plugins install "$PLUGIN_SPEC" --force >"$PLUGIN_INSTALL_LOG" 2>&1
goodclaw plugins inspect codex --runtime --json >"$PLUGIN_INSPECT_LOG"

node scripts/e2e/lib/codex-media-path/write-config.mjs

gateway_pid="$(goodclaw_e2e_start_gateway "$entry" "$PORT" "$GATEWAY_LOG")"
goodclaw_e2e_wait_gateway_ready "$gateway_pid" "$GATEWAY_LOG" 480 "$PORT"

PORT="$PORT" GOODCLAW_GATEWAY_TOKEN="$TOKEN" \
  tsx scripts/e2e/lib/codex-media-path/client.mjs >"$CLIENT_LOG" 2>&1

goodclaw_e2e_print_log "$CLIENT_LOG"
echo "Codex media-path Docker E2E passed"
