---
summary: "CLI reference for `goodclaw browser` (lifecycle, profiles, tabs, actions, state, and debugging)"
read_when:
  - You use `goodclaw browser` and want examples for common tasks
  - You want to control a browser running on another machine via a node host
  - You want to attach to your local signed-in Chrome via Chrome MCP
title: "Browser"
---

# `goodclaw browser`

Manage GoodClaw's browser control surface and run browser actions: lifecycle, profiles, tabs, snapshots, screenshots, navigation, input, state emulation, and debugging.

Related: [Browser tool](/tools/browser)

## Common flags

- `--url <gatewayWsUrl>`: Gateway WebSocket URL (defaults to config).
- `--token <token>`: Gateway token (if required).
- `--timeout <ms>`: request timeout in ms (default: `30000`).
- `--expect-final`: wait for a final Gateway response.
- `--browser-profile <name>`: choose a browser profile (default: `goodclaw`, or `browser.defaultProfile`).
- `--json`: machine-readable output (where supported). This is a browser-level option, so
  place it before the subcommand for an unambiguous form, such as
  `goodclaw browser --json status`. Trailing placement such as
  `goodclaw browser status --json` also works when the selected child command does not
  define its own `--json`.

## Quick start (local)

```bash
goodclaw browser profiles
goodclaw browser --browser-profile goodclaw start
goodclaw browser --browser-profile goodclaw open https://example.com
goodclaw browser --browser-profile goodclaw snapshot
```

Agents can run the same readiness check with `browser({ action: "doctor" })`.

## Quick troubleshooting

If `start` fails with `not reachable after start`, troubleshoot CDP readiness first. If `start` and `tabs` succeed but `open` or `navigate` fails, the browser control plane is healthy and the failure is usually a navigation SSRF policy block.

Minimal sequence:

```bash
goodclaw browser --browser-profile goodclaw doctor
goodclaw browser --browser-profile goodclaw start
goodclaw browser --browser-profile goodclaw tabs
goodclaw browser --browser-profile goodclaw open https://example.com
```

Detailed guidance: [Browser troubleshooting](/tools/browser#cdp-startup-failure-vs-navigation-ssrf-block)

## Lifecycle

```bash
goodclaw browser status
goodclaw browser doctor
goodclaw browser doctor --deep
goodclaw browser start
goodclaw browser start --headless
goodclaw browser stop
goodclaw browser --browser-profile goodclaw reset-profile
```

- `doctor --deep` adds a live snapshot probe: useful when basic CDP readiness is green but you want proof the current tab can be inspected.
- For a running local managed profile, `status` and `doctor` report cached
  graphics diagnostics from Chrome: hardware/software classification, renderer,
  backend, device/driver, feature and disabled-status details, and accelerated
  video capabilities. `goodclaw browser --json status` returns the full structured payload.
  Passive status never launches Chrome just to collect these facts.
- `stop` closes the active control session and clears temporary emulation overrides even for `attachOnly` and remote CDP profiles where GoodClaw did not launch the browser process itself. For local managed profiles, `stop` also stops the spawned browser process.
- `start --headless` applies only to that start request, and only when GoodClaw launches a local managed browser. It does not rewrite `browser.headless` or profile config, and is a no-op for an already-running browser.
- On Linux hosts without `DISPLAY` or `WAYLAND_DISPLAY`, local managed profiles run headless automatically unless `GOODCLAW_BROWSER_HEADLESS=0`, `browser.headless=false`, or `browser.profiles.<name>.headless=false` explicitly requests a visible browser.

## If the command is missing

If `goodclaw browser` is an unknown command, check `plugins.allow` in `~/.goodclaw/goodclaw.json`. When `plugins.allow` is present, list the bundled browser plugin explicitly unless the config already has a root `browser` block:

```json5
{
  plugins: {
    allow: ["telegram", "browser"],
  },
}
```

An explicit root `browser` block (for example `browser.enabled=true` or `browser.profiles.<name>`) also activates the bundled browser plugin under a restrictive plugin allowlist.

Related: [Browser tool](/tools/browser#missing-browser-command-or-tool)

## Profiles

Profiles are named browser routing configs:

- `goodclaw` (default): launches or attaches to a dedicated GoodClaw-managed Chrome instance (isolated user data dir).
- `user`: controls your existing signed-in Chrome session via Chrome DevTools MCP.
- custom CDP profiles: point at a local or remote CDP endpoint.

```bash
goodclaw browser profiles
goodclaw browser system-profiles
goodclaw browser system-profiles --browser brave
goodclaw browser import-profile --browser chrome --system Default --into imported
goodclaw browser import-profile --system "Profile 1" --into work --domains google.com,youtube.com
goodclaw browser create-profile --name work --color "#FF5A36"
goodclaw browser create-profile --name chrome-live --driver existing-session
goodclaw browser create-profile --name remote --cdp-url https://browser-host.example.com
goodclaw browser delete-profile --name work
```

Use a specific profile with `--browser-profile <name>` on any subcommand, for example `goodclaw browser --browser-profile work tabs`.

On macOS, `system-profiles` lists real Chrome, Brave, Edge, or Chromium profiles available on the host. `import-profile` decrypts their cookies after one macOS Keychain/Touch ID consent prompt and injects them into a fresh GoodClaw-managed profile. It imports cookies only; local storage and IndexedDB are unchanged. Some Google sessions use device-bound session credentials (DBSC) and can still require re-authentication after import.

When the macOS app uses a local Gateway, it can offer this import once and make the isolated imported profile the default for agent browsing. Import always requires an explicit click; successful import or dismissal suppresses later automatic prompts, and **Settings → General → Browser login** remains available for re-import.

System-profile import is enabled by default. Set `browser.allowSystemProfileImport=false` to disable both CLI and agent-triggered imports. Import is host-local and cannot run through the browser node proxy.

### Cookie sync to a remote Gateway

`import-profile` targets a managed profile on the same host. When your GoodClaw Gateway and agent browser run on a separate computer, use `cookie-sync` to decrypt cookies on this Mac and push them into a managed profile on that remote Gateway over the operator connection:

```bash
goodclaw browser cookie-sync --domains github.com,news.ycombinator.com --into work
goodclaw browser --url wss://gateway.example.com cookie-sync --domains github.com --into work --watch
```

- `--domains` is required. Cookie sync copies live session cookies, so it never sends an unrestricted cookie jar; a missing or empty allowlist is a hard error.
- `--into` selects the target managed profile on the Gateway (default `imported`); `--gateway`/`--url` selects a remote Gateway (default is the configured/local one).
- `--watch` keeps the command running and re-pushes when the source Cookies database changes. The macOS Keychain secret is read once per watch session, so you approve a single consent prompt rather than one per change.
- Decryption is host-local (macOS only) and reuses the same allowlist and Keychain path as `import-profile`. Cookies are decrypted on this Mac and shipped over the existing TLS-pinned Gateway connection; no cookie values are printed.
- Some Google sessions use device-bound session credentials (DBSC) that stay tied to this Mac and can still require re-authentication after sync. For those sites, prefer driving the browser on the Mac itself through the [browser node proxy](#remote-browser-control-node-host-proxy).

The macOS app exposes the same capability under **Settings → General → Cookie sync**: an off-by-default toggle, an editable domain allowlist, and a target-profile field. When enabled in remote mode it supervises `cookie-sync --watch` for you against the connected Gateway and shows a live status row.

## Chrome extension relay

```bash
goodclaw browser extension path
goodclaw browser extension install
goodclaw browser extension install --json --wait-ms 60000
goodclaw browser extension status
goodclaw browser extension status --json
goodclaw browser extension uninstall-host
goodclaw browser extension pair
goodclaw browser extension pair --gateway-url wss://gateway.example.com
goodclaw browser extension cdp
goodclaw browser extension cdp --json
```

- `extension install` copies the bundled runtime into a stable state-directory
  path and pre-registers its deterministic, origin-locked native bootstrap host
  in existing Chrome-family user-data roots. Launch Chrome, run this command,
  and use **Load unpacked** only after it prints the stable path. The command
  waits while Chrome records that exact path, then verifies the recorded ID
  against Chromium's path-derived ID. **Load unpacked** is the only manual
  action in normal setup.
- `extension status` reports the installed copy, detected IDs/profiles,
  owned-registration health, and whether manual setup is required. JSON output
  never includes a pairing string or relay key.
- `extension uninstall-host` removes only verified GoodClaw-owned native-host
  manifests and launchers. It does not remove the extension from Chrome.
- `extension path` is read-only. It prints the stable installed copy when
  present and the bundled source directory otherwise.
- `extension pair` remains the advanced manual flow. `--gateway-url` creates a
  direct remote-Gateway pairing URL; non-loopback URLs must use `wss://`.
- `extension cdp` prints non-secret Browser Relay Authentication v2 metadata:
  the loopback browser/CDP endpoints, protocol version, key ID, and fixed
  challenge/complete binding. It never prints the relay key or an authorization
  header by default.

Automatic local bootstrap connects through the local Gateway's exact
`/browser/extension` route so the first authenticated extension connection
starts the lazy browser-control service. Keep `goodclaw gateway run` or the
managed Gateway service running; no separate browser request or prewarm is
needed. Local GoodClaw and mcporter calls still use the profile relay port
reported by `extension pair` or `extension cdp` after that wakeup. Browser-node
pairings continue to use the relay on the browser-node host, while explicit
`--gateway-url` pairings remain direct-remote and manual-only.

The advanced manual `extension pair` command without `--gateway-url` retains
the host-local `/extension` relay URL. It does not wake Browser control, so the
selected profile relay must already be running before the extension connects.

`extension cdp --legacy-bearer` is a temporary migration escape hatch. It
prints the old Bearer header with a warning only while
`browser.extensionRelay.allowLegacyAuth=true`; otherwise it exits with an error
without printing a credential. Use `--json` for machine output; warnings remain
on stderr so stdout stays valid JSON.

Setup, security model, and recovery steps: [Chrome extension](/tools/chrome-extension).

If the extension already attempted automatic setup before the native host
existed, Chromium retains that miss for the running browser process. Restart
Chrome once, then repeat the ordered install flow; popup retries alone cannot
recover that existing process.

## Tabs

```bash
goodclaw browser tabs
goodclaw browser tab new --label docs
goodclaw browser tab label t1 docs
goodclaw browser tab select 2
goodclaw browser tab close 2
goodclaw browser open https://docs.openclaw.ai --label docs
goodclaw browser focus docs
goodclaw browser close t1
```

`tabs` returns `suggestedTargetId` first, then the stable `tabId` (such as `t1`), the optional label, and the raw `targetId`. Pass `suggestedTargetId` back into `focus`, `close`, snapshots, and actions. Assign a label with `open --label`, `tab new --label`, or `tab label`; labels, tab ids, raw target ids, and unique target-id prefixes are all accepted. The request field is still named `targetId` for compatibility, but it accepts any of these tab references.

Raw target ids are volatile diagnostic handles, not durable agent memory: when Chromium replaces the underlying raw target during a navigation or form submit, GoodClaw keeps the stable `tabId`/label attached to the replacement tab when it can prove the match. Prefer `suggestedTargetId`.

## Snapshot / screenshot / actions

Snapshot:

```bash
goodclaw browser snapshot
goodclaw browser snapshot --urls
```

Screenshot:

```bash
goodclaw browser screenshot
goodclaw browser screenshot --full-page
goodclaw browser screenshot --ref e12
goodclaw browser screenshot --labels
```

- `--full-page` is for page captures only; it cannot be combined with `--ref` or `--element`.
- `existing-session` / `user` profiles support page screenshots and `--ref` screenshots from snapshot output, but not CSS `--element` screenshots.
- `--labels` overlays current snapshot refs on the screenshot. On Playwright-backed profiles it works with `--full-page` (full-page overlay), `--ref` (element-clip overlay by ARIA ref), and `--element` (element-clip overlay by CSS selector); in element-clip modes labels are projected relative to the element. The response also includes an `annotations` array (omitted when empty) with each ref's bounding box: `ref`, `number`, `role`, optional `name`, and `box: {x, y, width, height}` in the captured image's coordinate space (viewport / fullpage / element-relative).
  `existing-session` profiles render a chrome-mcp overlay on page screenshots but do not use the Playwright projection helper and do not include `annotations`; CSS `--element` screenshots are unsupported there. Without Playwright or chrome-mcp, labeled screenshots are not available.
- `snapshot --urls` appends discovered link destinations to AI snapshots so agents can choose direct navigation targets instead of guessing from link text alone.

Navigate/click/type (ref-based UI automation):

```bash
goodclaw browser navigate https://example.com
goodclaw browser click <ref>
goodclaw browser click-coords 120 340
goodclaw browser type <ref> "hello"
goodclaw browser press Enter
goodclaw browser hover <ref>
goodclaw browser scrollintoview <ref>
goodclaw browser drag <startRef> <endRef>
goodclaw browser select <ref> OptionA OptionB
goodclaw browser fill --fields '[{"ref":"1","value":"Ada"}]'
goodclaw browser wait --text "Done"
goodclaw browser evaluate --fn '(el) => el.textContent' --ref <ref>
goodclaw browser evaluate --fn 'const title = document.title; return title;'
goodclaw browser evaluate --timeout-ms 30000 --fn 'async () => { await window.ready; return true; }'
```

`evaluate --fn` accepts a function source, an expression, or a statement body. Statement bodies are wrapped as async functions, so use `return` for the value you want back. Use `--timeout-ms` when the page-side function may need longer than the default evaluate timeout. `browser.evaluateEnabled=false` (default: `true`) disables both `evaluate` and `wait --fn`.

Action responses return the current raw `targetId` after action-triggered page replacement when GoodClaw can prove the replacement tab. Scripts should still store and pass `suggestedTargetId`/labels for long-lived workflows.

File + dialog helpers:

```bash
goodclaw browser upload /tmp/goodclaw/uploads/file.pdf --ref <ref>
goodclaw browser upload media://inbound/file.pdf --ref <ref>
goodclaw browser waitfordownload
goodclaw browser download <ref> report.pdf
goodclaw browser dialog --accept
goodclaw browser dialog --dismiss --dialog-id d1
```

Managed Chrome profiles save ordinary click-triggered downloads into the GoodClaw downloads directory (`/tmp/goodclaw/downloads` by default, or the configured temp root). Use `waitfordownload` or `download` when the agent needs to wait for a specific file and return its path; those explicit waiters own the next download. Uploads accept files from the GoodClaw temp uploads root and GoodClaw-managed inbound media, including `media://inbound/<id>` and sandbox-relative `media/inbound/<id>` references. Nested media refs, traversal, and arbitrary local paths are rejected.

When an action opens a modal dialog, the action response returns `blockedByDialog` with `browserState.dialogs.pending`; pass `--dialog-id` to answer it directly. Dialogs handled outside GoodClaw appear under `browserState.dialogs.recent`.

Batch actions:

```bash
goodclaw browser batch --actions '[{"kind":"wait","timeMs":500},{"kind":"click","ref":"12"},{"kind":"type","ref":"23","text":"hello"}]'
goodclaw browser batch --actions-file plan.json
goodclaw browser batch --actions-file - --continue
```

`goodclaw browser batch` sends a `kind="batch"` `/act` request with nested `BrowserActRequest` actions (`wait`, `click`, `type`, `evaluate`, ...) — not `open`/`navigate`/`snapshot`/`screenshot`, which are CLI subcommands, not `/act` kinds. `--continue` sets `stopOnError=false` (default stops on first error); `--target-id` scopes the whole batch to one tab. A failed nested action makes the command exit nonzero; use `--json` to retain the ordered `results` response. See [Browser batch CLI](/tools/browser-control#browser-batch-cli) for the full contract (ref lifecycle, target id conflicts, error summary). `batch` is not supported on `profile="user"` / existing-session profiles.

## State and storage

Viewport + emulation:

```bash
goodclaw browser resize 1280 720
goodclaw browser set viewport 1280 720
goodclaw browser set offline on
goodclaw browser set media dark
goodclaw browser set timezone Europe/London
goodclaw browser set locale en-GB
goodclaw browser set geo 51.5074 -0.1278 --accuracy 25
goodclaw browser set device "iPhone 14"
goodclaw browser set headers '{"x-test":"1"}'
goodclaw browser set credentials myuser mypass
```

Cookies + storage:

```bash
goodclaw browser cookies
goodclaw browser cookies set session abc123 --url https://example.com
goodclaw browser cookies clear
goodclaw browser storage local get
goodclaw browser storage local set token abc123
goodclaw browser storage session clear
```

## Debugging

```bash
goodclaw browser console --level error
goodclaw browser pdf
goodclaw browser responsebody "**/api"
goodclaw browser highlight <ref>
goodclaw browser errors --clear
goodclaw browser requests --filter api
goodclaw browser trace start
goodclaw browser trace stop --out trace.zip
```

## Existing Chrome via MCP

Use the built-in `user` profile, or create your own `existing-session` profile:

```bash
goodclaw browser --browser-profile user tabs
goodclaw browser create-profile --name chrome-live --driver existing-session
goodclaw browser create-profile --name brave-live --driver existing-session --user-data-dir "~/Library/Application Support/BraveSoftware/Brave-Browser"
goodclaw browser create-profile --name chrome-port --driver existing-session --cdp-url http://127.0.0.1:9222
goodclaw browser --browser-profile chrome-live tabs
```

The default existing-session path is host-only Chrome MCP auto-connect. If the browser is already running with a DevTools endpoint, pass `--cdp-url` so Chrome MCP attaches to that endpoint instead. For Docker, Browserless, or other remote setups where Chrome MCP semantics are not needed, use a CDP profile instead.

Current existing-session limits:

- Snapshot-driven actions use refs, not CSS selectors.
- Supported `act` requests use a built-in 60000 ms default when callers omit `timeoutMs`; per-call `timeoutMs` still wins.
- `click` is left-click only.
- `type` does not support `slowly=true`.
- `press` does not support `delayMs`.
- `hover`, `scrollintoview`, `drag`, `select`, and `fill` reject per-call timeout overrides; `evaluate` accepts `--timeout-ms`.
- `select` supports one value only.
- `wait --load networkidle` is not supported (works on managed and raw/remote CDP profiles).
- File uploads require `--ref` / `--input-ref`, do not support CSS `--element`, and support one file at a time.
- Dialog hooks do not support `--timeout`.
- Screenshots support page captures and `--ref`, but not CSS `--element`.
- `responsebody`, download interception, PDF export, and batch actions still require a managed browser or raw CDP profile.

## Remote browser control (node host proxy)

If the Gateway runs on a different machine than the browser, run a **node host** on the machine that has Chrome/Brave/Edge/Chromium. The Gateway proxies browser actions to that node; no separate browser control server is required.

Use `gateway.nodes.browser.mode` to control auto-routing and `gateway.nodes.browser.node` to pin a specific node if multiple are connected.

Security + remote setup: [Browser tool](/tools/browser), [Remote access](/gateway/remote), [Tailscale](/gateway/tailscale), [Security](/gateway/security)

## Related

- [CLI reference](/cli)
- [Browser](/tools/browser)
