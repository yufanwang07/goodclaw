#!/usr/bin/env bash
set -euo pipefail

source scripts/lib/goodclaw-e2e-instance.sh
source scripts/e2e/lib/plugins/fixtures.sh

goodclaw_e2e_eval_test_state_from_b64 "${GOODCLAW_TEST_STATE_SCRIPT_B64:?missing GOODCLAW_TEST_STATE_SCRIPT_B64}"

export npm_config_loglevel=error
export npm_config_fund=false
export npm_config_audit=false
export npm_config_prefix=/tmp/npm-prefix
export NPM_CONFIG_PREFIX=/tmp/npm-prefix
export PATH="/tmp/npm-prefix/bin:$PATH"
export CI=true
export GOODCLAW_DISABLE_BUNDLED_PLUGINS=1
export GOODCLAW_NO_ONBOARD=1
export GOODCLAW_NO_PROMPT=1

baseline="${GOODCLAW_UPDATE_CORRUPT_PLUGIN_BASELINE:-goodclaw@latest}"
update_timeout_seconds="$(goodclaw_e2e_read_positive_int_env GOODCLAW_UPDATE_CORRUPT_PLUGIN_TIMEOUT_SECONDS 900)"
default_update_step_timeout_seconds="$update_timeout_seconds"
if [ "$update_timeout_seconds" -gt 60 ]; then
  default_update_step_timeout_seconds=$((10#$update_timeout_seconds - 30))
fi
update_step_timeout_seconds="$(goodclaw_e2e_read_positive_int_env GOODCLAW_UPDATE_CORRUPT_PLUGIN_STEP_TIMEOUT_SECONDS "$default_update_step_timeout_seconds")"
echo "Installing baseline GoodClaw package: $baseline"
if ! goodclaw_e2e_maybe_timeout "${GOODCLAW_E2E_NPM_INSTALL_TIMEOUT:-600s}" npm install -g --prefix /tmp/npm-prefix --omit=optional "$baseline" >/tmp/goodclaw-update-corrupt-baseline-install.log 2>&1; then
  goodclaw_e2e_print_log /tmp/goodclaw-update-corrupt-baseline-install.log >&2
  exit 1
fi

package_root="$(goodclaw_e2e_package_root /tmp/npm-prefix)"
entry="$(goodclaw_e2e_package_entrypoint "$package_root")"
export GOODCLAW_ENTRY="$entry"

npm_pack_dir="$(mktemp -d "/tmp/goodclaw-corrupt-plugin-pack.XXXXXX")"
npm_registry_dir="$(mktemp -d "/tmp/goodclaw-corrupt-plugin-registry.XXXXXX")"
pack_fixture_plugin "$npm_pack_dir" /tmp/demo-corrupt-plugin.tgz demo-corrupt-plugin 0.0.1 demo.corrupt "Demo Corrupt Plugin"
start_npm_fixture_registry "@goodclaw/demo-corrupt-plugin" "0.0.1" /tmp/demo-corrupt-plugin.tgz "$npm_registry_dir"

echo "Installing managed external plugin..."
node "$entry" plugins install "npm:@goodclaw/demo-corrupt-plugin@0.0.1" --force >/tmp/goodclaw-corrupt-plugin-install.log 2>&1
node "$entry" config set plugins.allow '["demo-corrupt-plugin"]' >/dev/null
node "$entry" plugins inspect demo-corrupt-plugin --runtime --json >/tmp/goodclaw-corrupt-plugin-before.json
unset NPM_CONFIG_REGISTRY npm_config_registry

plugin_dir="$(
  node -e '
    const fs = require("node:fs");
    const payload = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    const installPath = payload.install?.installPath ?? payload.plugin?.rootDir;
    if (!installPath) {
      throw new Error("missing plugin install path in inspect output");
    }
    process.stdout.write(installPath);
  ' /tmp/goodclaw-corrupt-plugin-before.json
)"
rm -f "$plugin_dir/package.json"
if [ -f "$plugin_dir/package.json" ]; then
  echo "Expected corrupt plugin package.json to be removed before update." >&2
  exit 1
fi

echo "Updating GoodClaw with corrupt plugin present..."
set +e
goodclaw_e2e_maybe_timeout "${update_timeout_seconds}s" \
  node "$entry" update \
  --channel beta \
  --tag "${GOODCLAW_CURRENT_PACKAGE_TGZ:?missing GOODCLAW_CURRENT_PACKAGE_TGZ}" \
  --yes \
  --no-restart \
  --timeout "$update_step_timeout_seconds" \
  --json \
  >/tmp/goodclaw-update-corrupt-plugin.json \
  2>/tmp/goodclaw-update-corrupt-plugin.err
update_status=$?
set -e
if [ "$update_status" -ne 0 ]; then
  if ! node scripts/e2e/lib/plugin-update/probe.mjs assert-legacy-post-update-plugin-failure /tmp/goodclaw-update-corrupt-plugin.json; then
    echo "goodclaw update failed or timed out after ${update_timeout_seconds}s with corrupt plugin present" >&2
    goodclaw_e2e_print_log /tmp/goodclaw-update-corrupt-plugin.err >&2
    goodclaw_e2e_print_log /tmp/goodclaw-update-corrupt-plugin.json >&2
    exit "$update_status"
  fi
  echo "Legacy updater reported post-update plugin failure after installing the new core; verifying updated entrypoint..."
  set +e
  GOODCLAW_UPDATE_POST_CORE=1 \
    GOODCLAW_UPDATE_POST_CORE_CHANNEL=beta \
    GOODCLAW_UPDATE_POST_CORE_RESULT_PATH=/tmp/goodclaw-update-corrupt-plugin-post-core.json \
    goodclaw_e2e_maybe_timeout "${update_timeout_seconds}s" \
    node "$entry" update \
    --yes \
    --no-restart \
    --timeout "$update_step_timeout_seconds" \
    --json \
    >/tmp/goodclaw-update-corrupt-plugin-post-core.stdout \
    2>/tmp/goodclaw-update-corrupt-plugin-post-core.err
  post_core_status=$?
  set -e
  if [ "$post_core_status" -ne 0 ]; then
    echo "updated GoodClaw entry failed or timed out after ${update_timeout_seconds}s during post-core plugin verification" >&2
    goodclaw_e2e_print_log /tmp/goodclaw-update-corrupt-plugin-post-core.err >&2
    goodclaw_e2e_print_log /tmp/goodclaw-update-corrupt-plugin-post-core.stdout >&2
    goodclaw_e2e_print_log /tmp/goodclaw-update-corrupt-plugin-post-core.json >&2
    exit "$post_core_status"
  fi
  node scripts/e2e/lib/plugin-update/probe.mjs assert-corrupt-plugin-result /tmp/goodclaw-update-corrupt-plugin-post-core.json demo-corrupt-plugin
  node scripts/e2e/lib/plugin-update/probe.mjs assert-disabled-policy-preserved "$GOODCLAW_CONFIG_PATH" demo-corrupt-plugin
  exit 0
fi

if ! node scripts/e2e/lib/plugin-update/probe.mjs assert-corrupt-update /tmp/goodclaw-update-corrupt-plugin.json demo-corrupt-plugin; then
  echo "corrupt update JSON payload:" >&2
  goodclaw_e2e_print_log /tmp/goodclaw-update-corrupt-plugin.json >&2
  echo "corrupt update stderr:" >&2
  goodclaw_e2e_print_log /tmp/goodclaw-update-corrupt-plugin.err >&2
  exit 1
fi
node scripts/e2e/lib/plugin-update/probe.mjs assert-disabled-policy-preserved "$GOODCLAW_CONFIG_PATH" demo-corrupt-plugin
