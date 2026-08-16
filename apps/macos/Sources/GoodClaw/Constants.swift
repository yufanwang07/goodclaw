import Foundation

// Stable identifier used for both the macOS LaunchAgent label and Nix-managed defaults suite.
// nix-goodclaw writes app defaults into this suite to survive app bundle identifier churn.
let launchdLabel = "ai.goodclaw.mac"
var gatewayLaunchdLabel: String {
    AppProfile.current.gatewayLaunchAgentLabel
}

let nodeLaunchdLabel = "ai.goodclaw.node"
let onboardingVersionKey = "goodclaw.onboardingVersion"
let onboardingSeenKey = "goodclaw.onboardingSeen"
let onboardingSystemAgentPendingKey = "goodclaw.onboardingSystemAgentPending"
// Pre-rename releases persisted pending activations under the Crestodian key.
let onboardingSystemAgentPendingRetiredKey = "goodclaw.onboardingCrestodianPending"
let currentOnboardingVersion = 8
let pauseDefaultsKey = "goodclaw.pauseEnabled"
let iconAnimationsEnabledKey = "goodclaw.iconAnimationsEnabled"
let swabbleEnabledKey = "goodclaw.swabbleEnabled"
let swabbleTriggersKey = "goodclaw.swabbleTriggers"
let voiceWakeTriggerChimeKey = "goodclaw.voiceWakeTriggerChime"
let voiceWakeSendChimeKey = "goodclaw.voiceWakeSendChime"
let showDockIconKey = "goodclaw.showDockIcon"
let defaultVoiceWakeTriggers = ["goodclaw"]
let voiceWakeMaxWords = 32
let voiceWakeMaxWordLength = 64
let voiceWakeMicKey = "goodclaw.voiceWakeMicID"
let voiceWakeMicNameKey = "goodclaw.voiceWakeMicName"
let voiceWakeLocaleKey = "goodclaw.voiceWakeLocaleID"
let voiceWakeAdditionalLocalesKey = "goodclaw.voiceWakeAdditionalLocaleIDs"
let voicePushToTalkEnabledKey = "goodclaw.voicePushToTalkEnabled"
let voiceWakeTriggersTalkModeKey = "goodclaw.voiceWakeTriggersTalkMode"
let talkEnabledKey = "goodclaw.talkEnabled"
let talkPhaseSoundsEnabledKey = "goodclaw.talkPhaseSoundsEnabled"
let talkShiftToStopEnabledKey = "goodclaw.talkShiftToStopEnabled"
let iconOverrideKey = "goodclaw.iconOverride"
let connectionModeKey = "goodclaw.connectionMode"
let remoteTargetKey = "goodclaw.remoteTarget"
let remoteIdentityKey = "goodclaw.remoteIdentity"
let remoteProjectRootKey = "goodclaw.remoteProjectRoot"
let remoteCliPathKey = "goodclaw.remoteCliPath"
let canvasEnabledKey = "goodclaw.canvasEnabled"
let quickChatEnabledKey = "goodclaw.quickChatEnabled"
let cameraEnabledKey = "goodclaw.cameraEnabled"
let computerControlEnabledKey = "goodclaw.computerControlEnabled"
let computerControlProviderKey = "goodclaw.computerControlProvider"
let cookieSyncEnabledKey = "goodclaw.cookieSyncEnabled"
let cookieSyncIntoProfileKey = "goodclaw.cookieSyncIntoProfile"
let cookieSyncDomainsKey = "goodclaw.cookieSyncDomains"

func isComputerControlEnabled(defaults: UserDefaults = AppDefaults.standard) -> Bool {
    // object(forKey:) preserves an explicit false; bool(forKey:) would conflate it with an unset default.
    defaults.object(forKey: computerControlEnabledKey) as? Bool ?? true
}

let activeComputerPresenceEnabledKey = "goodclaw.activeComputerPresenceEnabled"
let locationModeKey = "goodclaw.locationMode"
let locationPreciseKey = "goodclaw.locationPreciseEnabled"
let peekabooBridgeEnabledKey = "goodclaw.peekabooBridgeEnabled"
let deepLinkKeyKey = "goodclaw.deepLinkKey"
let cliInstallPromptedVersionKey = "goodclaw.cliInstallPromptedVersion"
let cliInstallPolicyKey = "goodclaw.cliInstallPolicy"
let cliManagedRestartPendingKey = "goodclaw.cliManagedRestartPending"
let postAppUpdateReceiptKey = "goodclaw.postAppUpdateReceipt"
let lastLaunchedAppVersionKey = "goodclaw.lastLaunchedAppVersion"
let cliValidatedExecutableKey = "goodclaw.cliValidatedExecutable"
let cliValidatedVersionKey = "goodclaw.cliValidatedVersion"
let macNodeIdentityProfileKey = "goodclaw.macNodeIdentityProfile"
let heartbeatsEnabledKey = "goodclaw.heartbeatsEnabled"
let debugPaneEnabledKey = "goodclaw.debugPaneEnabled"
let nativeSettingsPanesEnabledKey = "goodclaw.nativeSettingsPanesEnabled"
let debugFileLogEnabledKey = "goodclaw.debug.fileLogEnabled"
let appLogLevelKey = "goodclaw.debug.appLogLevel"
let voiceWakeSupported: Bool = ProcessInfo.processInfo.operatingSystemVersion.majorVersion >= 26
