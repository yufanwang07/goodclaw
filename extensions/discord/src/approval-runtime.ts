// Discord plugin module implements approval runtime behavior.
export {
  isChannelExecApprovalClientEnabledFromConfig,
  matchesApprovalRequestFilters,
  getExecApprovalReplyMetadata,
} from "goodclaw/plugin-sdk/approval-client-runtime";
export { resolveApprovalApprovers } from "goodclaw/plugin-sdk/approval-auth-runtime";
export { createApproverRestrictedNativeApprovalCapability } from "goodclaw/plugin-sdk/approval-delivery-runtime";
export {
  createChannelApproverDmTargetResolver,
  createChannelNativeOriginTargetResolver,
} from "goodclaw/plugin-sdk/approval-native-runtime";
