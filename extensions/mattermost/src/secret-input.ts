// Mattermost plugin module implements secret input behavior.
export type { SecretInput } from "goodclaw/plugin-sdk/secret-input";
export {
  buildSecretInputSchema,
  hasConfiguredSecretInput,
  resolveSecretInputString,
} from "goodclaw/plugin-sdk/secret-input";
export type { SecretInputStringResolutionMode } from "goodclaw/plugin-sdk/secret-input";
