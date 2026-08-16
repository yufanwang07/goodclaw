// Device Pair API module exposes the plugin public contract.
export {
  approveDevicePairing,
  clearDeviceBootstrapTokens,
  issueDeviceBootstrapToken,
  PAIRING_SETUP_BOOTSTRAP_PROFILE,
  listDevicePairing,
  revokeDeviceBootstrapToken,
  type DeviceBootstrapProfile,
} from "goodclaw/plugin-sdk/device-bootstrap";
export { definePluginEntry, type GoodClawPluginApi } from "goodclaw/plugin-sdk/plugin-entry";
export {
  resolveGatewayBindUrl,
  resolveGatewayPort,
  resolveTailnetHostWithRunner,
  resolveTailscaleServeGatewayUrlsWithRunner,
} from "goodclaw/plugin-sdk/core";
export { resolveAdvertisedLanHost } from "goodclaw/plugin-sdk/gateway-runtime";
export {
  resolvePreferredGoodClawTmpDir,
  runPluginCommandWithTimeout,
} from "goodclaw/plugin-sdk/sandbox";
export { renderQrPngBase64, renderQrPngDataUrl, writeQrPngTempFile } from "./qr-image.js";
