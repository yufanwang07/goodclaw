import AVFoundation
import Contacts
import CoreLocation
import CoreMotion
import EventKit
import Foundation
import GoodClawKit
import ReplayKit
import Speech
import UIKit

struct GatewayManualTransportPresentation: Equatable {
    let requiresTLS: Bool
    let effectiveTLS: Bool
    let helperText: String?
}

extension GatewayConnectionController {
    func buildGatewayURL(
        host: String,
        port: Int,
        useTLS: Bool,
        contextPath: String? = nil) -> URL?
    {
        GatewayConnectEndpoint(
            host: host,
            port: port,
            tls: useTLS,
            contextPath: contextPath).websocketURL
    }

    func resolveManualUseTLS(host: String, useTLS: Bool) -> Bool {
        Self.manualTransportPresentation(
            host: host,
            requestedTLS: useTLS).effectiveTLS
    }

    static func manualTransportPresentation(
        host: String,
        requestedTLS: Bool) -> GatewayManualTransportPresentation
    {
        let trimmedHost = host.trimmingCharacters(in: .whitespacesAndNewlines)
        let requiresTLS = !trimmedHost.isEmpty && !LoopbackHost.isLocalNetworkHost(trimmedHost)
        let effectiveTLS = requestedTLS || requiresTLS
        let helperText: String? = if requiresTLS {
            String(localized: "Secure connection is required for this host.")
        } else if effectiveTLS {
            nil
        } else {
            String(localized: "Use only on a trusted private network.")
        }
        return GatewayManualTransportPresentation(
            requiresTLS: requiresTLS,
            effectiveTLS: effectiveTLS,
            helperText: helperText)
    }

    func manualStableID(host: String, port: Int, contextPath: String? = nil) -> String {
        ManualAuthOverride.manualStableID(host: host, port: port, contextPath: contextPath)
    }

    func makeConnectOptions(
        stableID: String?,
        deviceAuthGatewayID: String?,
        allowStoredDeviceAuth: Bool = true) async -> GatewayConnectOptions
    {
        let defaults = UserDefaults.standard
        let displayName = self.resolvedDisplayName(defaults: defaults)
        let resolvedClientId = self.resolvedClientId(defaults: defaults, stableID: stableID)
        let permissions = await self.currentPermissions()

        return GatewayConnectOptions(
            role: "node",
            scopes: [],
            caps: self.currentCaps(),
            commands: self.currentCommands(),
            permissions: permissions,
            clientId: resolvedClientId,
            clientMode: "node",
            clientDisplayName: displayName,
            allowStoredDeviceAuth: allowStoredDeviceAuth,
            deviceAuthGatewayID: GatewayStableIdentifier.exact(deviceAuthGatewayID))
    }

    private func resolvedClientId(defaults: UserDefaults, stableID: String?) -> String {
        if let stableID,
           let override = GatewaySettingsStore.loadGatewayClientIdOverride(stableID: stableID)
        {
            return override
        }
        let manualClientId = defaults.string(forKey: "gateway.manual.clientId")?
            .trimmingCharacters(in: .whitespacesAndNewlines)
        if manualClientId?.isEmpty == false {
            return manualClientId!
        }
        return "goodclaw-ios"
    }

    private func resolvedDisplayName(defaults: UserDefaults) -> String {
        let key = "node.displayName"
        let existingRaw = defaults.string(forKey: key)
        let resolved = NodeDisplayName.resolve(
            existing: existingRaw,
            deviceName: UIDevice.current.name,
            interfaceIdiom: UIDevice.current.userInterfaceIdiom)
        let existing = existingRaw?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        if existing.isEmpty || NodeDisplayName.isGeneric(existing) {
            defaults.set(resolved, forKey: key)
        }
        return resolved
    }

    private func currentCaps() -> [String] {
        var caps = [
            GoodClawCapability.canvas.rawValue,
            GoodClawCapability.screen.rawValue,
        ]

        // Default-on: if the key doesn't exist yet, treat it as enabled.
        let cameraEnabled =
            UserDefaults.standard.object(forKey: "camera.enabled") == nil
                ? true
                : UserDefaults.standard.bool(forKey: "camera.enabled")
        if cameraEnabled { caps.append(GoodClawCapability.camera.rawValue) }

        let voiceWakeEnabled = UserDefaults.standard.bool(forKey: VoiceWakePreferences.enabledKey)
        if voiceWakeEnabled { caps.append(GoodClawCapability.voiceWake.rawValue) }

        let locationModeRaw = UserDefaults.standard.string(forKey: "location.enabledMode") ?? "off"
        let locationMode = GoodClawLocationMode(rawValue: locationModeRaw) ?? .off
        if locationMode != .off { caps.append(GoodClawCapability.location.rawValue) }

        caps.append(GoodClawCapability.device.rawValue)
        caps.append(GoodClawCapability.talk.rawValue)
        if WatchMessagingService.isSupportedOnDevice() {
            caps.append(GoodClawCapability.watch.rawValue)
        }
        caps.append(GoodClawCapability.photos.rawValue)
        caps.append(GoodClawCapability.contacts.rawValue)
        caps.append(GoodClawCapability.calendar.rawValue)
        caps.append(GoodClawCapability.reminders.rawValue)
        if Self.motionAvailable() {
            caps.append(GoodClawCapability.motion.rawValue)
        }
        if HealthAuthorization.isEnabled {
            caps.append(GoodClawCapability.health.rawValue)
        }

        return caps
    }

    private func currentCommands() -> [String] {
        var commands: [String] = [
            GoodClawCanvasCommand.present.rawValue,
            GoodClawCanvasCommand.hide.rawValue,
            GoodClawCanvasCommand.navigate.rawValue,
            GoodClawCanvasCommand.evalJS.rawValue,
            GoodClawCanvasCommand.snapshot.rawValue,
            GoodClawCanvasA2UICommand.push.rawValue,
            GoodClawCanvasA2UICommand.pushJSONL.rawValue,
            GoodClawCanvasA2UICommand.reset.rawValue,
            GoodClawScreenCommand.record.rawValue,
            GoodClawSystemCommand.notify.rawValue,
            GoodClawChatCommand.push.rawValue,
            GoodClawTalkCommand.pttStart.rawValue,
            GoodClawTalkCommand.pttStop.rawValue,
            GoodClawTalkCommand.pttCancel.rawValue,
            GoodClawTalkCommand.pttOnce.rawValue,
        ]

        let caps = Set(self.currentCaps())
        if caps.contains(GoodClawCapability.camera.rawValue) {
            commands.append(GoodClawCameraCommand.list.rawValue)
            commands.append(GoodClawCameraCommand.snap.rawValue)
            commands.append(GoodClawCameraCommand.clip.rawValue)
        }
        if caps.contains(GoodClawCapability.location.rawValue) {
            commands.append(GoodClawLocationCommand.get.rawValue)
        }
        if caps.contains(GoodClawCapability.device.rawValue) {
            commands.append(GoodClawDeviceCommand.status.rawValue)
            commands.append(GoodClawDeviceCommand.info.rawValue)
        }
        if caps.contains(GoodClawCapability.watch.rawValue) {
            commands.append(GoodClawWatchCommand.status.rawValue)
            commands.append(GoodClawWatchCommand.notify.rawValue)
        }
        if caps.contains(GoodClawCapability.photos.rawValue) {
            commands.append(GoodClawPhotosCommand.latest.rawValue)
        }
        if caps.contains(GoodClawCapability.contacts.rawValue) {
            commands.append(GoodClawContactsCommand.search.rawValue)
            commands.append(GoodClawContactsCommand.add.rawValue)
        }
        if caps.contains(GoodClawCapability.calendar.rawValue) {
            commands.append(GoodClawCalendarCommand.events.rawValue)
            commands.append(GoodClawCalendarCommand.add.rawValue)
        }
        if caps.contains(GoodClawCapability.reminders.rawValue) {
            commands.append(GoodClawRemindersCommand.list.rawValue)
            commands.append(GoodClawRemindersCommand.add.rawValue)
        }
        if caps.contains(GoodClawCapability.motion.rawValue) {
            commands.append(GoodClawMotionCommand.activity.rawValue)
            commands.append(GoodClawMotionCommand.pedometer.rawValue)
        }
        if caps.contains(GoodClawCapability.health.rawValue) {
            commands.append(GoodClawHealthCommand.summary.rawValue)
        }

        return commands
    }

    private func currentPermissions() async -> [String: Bool] {
        var permissions: [String: Bool] = [:]
        permissions["camera"] = AVCaptureDevice.authorizationStatus(for: .video) == .authorized
        permissions["microphone"] = AVCaptureDevice.authorizationStatus(for: .audio) == .authorized
        permissions["speechRecognition"] = SFSpeechRecognizer.authorizationStatus() == .authorized
        let locationStatus = self.locationAuthorizationSnapshot.authorizationStatus
        let locationServicesEnabled = await Self.locationServicesEnabled()
        permissions["location"] = Self.isLocationAvailable(
            servicesEnabled: locationServicesEnabled,
            status: locationStatus)
        permissions["screenRecording"] = RPScreenRecorder.shared().isAvailable

        permissions["photos"] = PhotoLibraryAccess.canRead(PhotoLibraryAccess.authorizationStatus())
        let contactsStatus = CNContactStore.authorizationStatus(for: .contacts)
        permissions["contacts"] = contactsStatus == .authorized || contactsStatus == .limited

        let calendarStatus = EKEventStore.authorizationStatus(for: .event)
        permissions["calendar"] = Self.hasEventKitReadAccess(calendarStatus)
        let remindersStatus = EKEventStore.authorizationStatus(for: .reminder)
        permissions["reminders"] = Self.hasEventKitReadAccess(remindersStatus)

        let motionStatus = CMMotionActivityManager.authorizationStatus()
        let pedometerStatus = CMPedometer.authorizationStatus()
        permissions["motion"] =
            motionStatus == .authorized || pedometerStatus == .authorized

        return permissions
    }

    private static func locationServicesEnabled() async -> Bool {
        await Task.detached(priority: .utility) {
            CLLocationManager.locationServicesEnabled()
        }.value
    }

    private static func isLocationAvailable(servicesEnabled: Bool, status: CLAuthorizationStatus) -> Bool {
        guard servicesEnabled else { return false }
        switch status {
        case .authorizedAlways, .authorizedWhenInUse:
            return true
        default:
            return false
        }
    }

    private static func hasEventKitReadAccess(_ status: EKAuthorizationStatus) -> Bool {
        status == .fullAccess
    }

    private static func motionAvailable() -> Bool {
        CMMotionActivityManager.isActivityAvailable() || CMPedometer.isStepCountingAvailable()
    }
}

#if DEBUG
extension GatewayConnectionController {
    func _test_resolvedDisplayName(defaults: UserDefaults) -> String {
        self.resolvedDisplayName(defaults: defaults)
    }

    func _test_currentCaps() -> [String] {
        self.currentCaps()
    }

    func _test_currentCommands() -> [String] {
        self.currentCommands()
    }

    func _test_currentPermissions() async -> [String: Bool] {
        await self.currentPermissions()
    }

    static func _test_hasEventKitReadAccess(_ status: EKAuthorizationStatus) -> Bool {
        self.hasEventKitReadAccess(status)
    }

    static func _test_isLocationAvailable(servicesEnabled: Bool, status: CLAuthorizationStatus) -> Bool {
        self.isLocationAvailable(servicesEnabled: servicesEnabled, status: status)
    }

    func _test_resolveManualUseTLS(host: String, useTLS: Bool) -> Bool {
        self.resolveManualUseTLS(host: host, useTLS: useTLS)
    }
}
#endif
