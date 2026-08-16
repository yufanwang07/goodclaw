#!/usr/bin/env bash
# Proves hosted npm installation plus dedicated-prefix source installation.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
source "$ROOT_DIR/scripts/lib/docker-e2e-image.sh"

IMAGE_NAME="$(docker_e2e_resolve_image "goodclaw-cli-installer-distribution:local")"
PACKAGE_TGZ="$(
  docker_e2e_prepare_package_tgz cli-installer-distribution "${GOODCLAW_CURRENT_PACKAGE_TGZ:-}"
)"
HOSTED_PROOF_CONTAINER="goodclaw-hosted-installer-proof-$$"
SOURCE_PROOF_CONTAINER="goodclaw-source-installer-proof-$$"
SOURCE_BUNDLE="$(mktemp "${TMPDIR:-/tmp}/goodclaw-source.XXXXXX.bundle")"
SOURCE_PROOF_SCRIPT="$(mktemp "${TMPDIR:-/tmp}/goodclaw-source-proof.XXXXXX.sh")"
SOURCE_SHA="$(git -C "$ROOT_DIR" rev-parse HEAD)"
SOURCE_MEMORY="${GOODCLAW_CLI_INSTALLER_SOURCE_MEMORY:-16g}"

cleanup() {
  docker_e2e_docker_cmd rm -f \
    "$HOSTED_PROOF_CONTAINER" \
    "$SOURCE_PROOF_CONTAINER" >/dev/null 2>&1 || true
  docker_e2e_cleanup_package_tgz "$PACKAGE_TGZ"
  rm -f "$SOURCE_BUNDLE" "$SOURCE_PROOF_SCRIPT"
}
trap cleanup EXIT

git -C "$ROOT_DIR" bundle create "$SOURCE_BUNDLE" HEAD
cat >"$SOURCE_PROOF_SCRIPT" <<'SOURCE_PROOF'
#!/usr/bin/env bash
set -euo pipefail

test -r "$0"
test -x "$0"
command -v curl >/dev/null
git clone -q /tmp/goodclaw-source.bundle /tmp/goodclaw-source
git -C /tmp/goodclaw-source checkout -q --detach "$GOODCLAW_SOURCE_SHA"
bash /tmp/goodclaw-source/scripts/install-cli.sh \
  --install-method git \
  --git-dir /tmp/goodclaw-source \
  --version "$GOODCLAW_SOURCE_SHA" \
  --no-git-update \
  --prefix /tmp/goodclaw-prefix \
  --node-version 24.15.0 \
  --no-onboard

prefix_node=/tmp/goodclaw-prefix/tools/node/bin/node
prefix_cli=/tmp/goodclaw-prefix/bin/goodclaw
test -x "$prefix_node"
test -x "$prefix_cli"
grep -Fq "exec \"$prefix_node\"" "$prefix_cli"
grep -Fq "/tmp/goodclaw-source/dist/entry.js" "$prefix_cli"
export PATH="/tmp/goodclaw-prefix/bin:$PATH"
test "$(command -v goodclaw)" = "$prefix_cli"
test "$(git -C /tmp/goodclaw-source rev-parse HEAD)" = "$GOODCLAW_SOURCE_SHA"
goodclaw_version="$(goodclaw --version)"
goodclaw --help >/tmp/goodclaw-help
test -s /tmp/goodclaw-help
status_json="$(goodclaw update status --json)"
STATUS_JSON="$status_json" node -e "
  const status = JSON.parse(process.env.STATUS_JSON);
  if (status.update?.installKind !== \"git\") {
    throw new Error(\`expected git install kind, got \${status.update?.installKind}\`);
  }
"
printf "prefixNode=%s@%s\n" "$prefix_node" "$("$prefix_node" --version)"
printf "prefixGoodClaw=%s@%s\n" "$prefix_cli" "$goodclaw_version"
printf "sourceHead=%s installKind=git\n" "$GOODCLAW_SOURCE_SHA"
printf "sourceOnboard=disabled\n"
touch /tmp/goodclaw-proof-ready
exec sleep infinity
SOURCE_PROOF
chmod 0555 "$SOURCE_PROOF_SCRIPT"

docker_e2e_build_or_reuse \
  "$IMAGE_NAME" \
  cli-installer-distribution \
  "$ROOT_DIR/scripts/e2e/Dockerfile" \
  "$ROOT_DIR" \
  bare

echo "==> Hosted install.sh exact-candidate proof"
docker_e2e_docker_run_cmd run -d \
  --name "$HOSTED_PROOF_CONTAINER" \
  -e HOME=/tmp/goodclaw-hosted-home \
  -e GOODCLAW_NO_ONBOARD=1 \
  -e GOODCLAW_NO_PROMPT=1 \
  -v "$PACKAGE_TGZ:/tmp/goodclaw-current.tgz:ro" \
  -v "$ROOT_DIR/scripts/install.sh:/tmp/install.sh:ro" \
  "$IMAGE_NAME" \
  bash -lc '
    set -euo pipefail
    mkdir -p "$HOME"
    bash /tmp/install.sh \
      --install-method npm \
      --version file:/tmp/goodclaw-current.tgz \
      --no-onboard \
      --no-prompt
    source "$HOME/.bashrc"
    hash -r
    goodclaw_path="$(command -v goodclaw)"
    test -n "$goodclaw_path"
    node_path="$(command -v node)"
    node_version="$(node --version)"
    goodclaw_version="$(goodclaw --version)"
    goodclaw --help >/tmp/goodclaw-help
    test -s /tmp/goodclaw-help
    printf "hostedNode=%s@%s\n" "$node_path" "$node_version"
    printf "hostedGoodClaw=%s@%s\n" "$goodclaw_path" "$goodclaw_version"
    printf "hostedOnboard=disabled\n"
    touch /tmp/goodclaw-proof-ready
    exec sleep infinity
  ' >/dev/null

# A full source install builds every workspace package; the shared 8g cap OOMs before wrapper creation.
echo "==> install-cli.sh dedicated-prefix source-checkout proof"
docker_e2e_docker_run_cmd run -d \
  --name "$SOURCE_PROOF_CONTAINER" \
  --memory "$SOURCE_MEMORY" \
  -e HOME=/tmp/goodclaw-source-home \
  -e GOODCLAW_NO_ONBOARD=1 \
  -e GOODCLAW_NO_PROMPT=1 \
  -e COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
  -e "GOODCLAW_SOURCE_SHA=$SOURCE_SHA" \
  --user root \
  -v "$SOURCE_BUNDLE:/tmp/goodclaw-source.bundle:ro" \
  -v "$SOURCE_PROOF_SCRIPT:/tmp/source-proof.sh:ro" \
  "$IMAGE_NAME" \
  bash -lc '
    set -euo pipefail
    apt-get update
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends curl
    rm -rf /var/lib/apt/lists/*
    command -v curl >/dev/null
    install -d -o appuser -g appuser "$HOME"
    exec runuser -u appuser -- env \
      HOME="$HOME" \
      GOODCLAW_NO_ONBOARD="$GOODCLAW_NO_ONBOARD" \
      GOODCLAW_NO_PROMPT="$GOODCLAW_NO_PROMPT" \
      COREPACK_ENABLE_DOWNLOAD_PROMPT="$COREPACK_ENABLE_DOWNLOAD_PROMPT" \
      GOODCLAW_SOURCE_SHA="$GOODCLAW_SOURCE_SHA" \
      bash /tmp/source-proof.sh
  ' >/dev/null

wait_for_proof() {
  local container_name="$1"
  for _ in $(seq 1 1200); do
    if docker exec "$container_name" test -f /tmp/goodclaw-proof-ready; then
      docker logs "$container_name"
      return 0
    fi
    if [ "$(docker inspect --format '{{.State.Running}}' "$container_name")" != "true" ]; then
      docker logs "$container_name" >&2
      return 1
    fi
    sleep 1
  done
  docker logs "$container_name" >&2
  return 1
}

wait_for_proof "$HOSTED_PROOF_CONTAINER"
wait_for_proof "$SOURCE_PROOF_CONTAINER"
echo "CLI installer distribution proof passed."
