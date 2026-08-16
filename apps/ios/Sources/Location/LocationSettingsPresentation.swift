import CoreLocation
import Foundation
import GoodClawKit

enum LocationSettingsAction: Equatable {
    case setMode(GoodClawLocationMode)
    case openAppSettings(GoodClawLocationMode)
}

struct LocationSettingsPresentation: Equatable {
    var selectedMode: GoodClawLocationMode
    var summary: LocationPermissionSummary

    var sharingControlIsOn: Bool {
        self.selectedMode != .off
    }

    var showsAccessLevel: Bool {
        self.selectedMode != .off
    }

    var accessLevelText: String? {
        self.selectedMode.locationAccessLevelText
    }

    var statusText: String? {
        guard self.selectedMode != .off else { return nil }
        guard self.summary.needsAttention else { return nil }

        if !self.summary.locationServicesEnabled {
            return String(localized: "Location Services are off in iOS Settings.")
        }

        switch self.summary.authorizationStatus {
        case .notDetermined:
            return String(localized: "iOS permission is required to share location.")
        case .denied:
            return String(localized: "Location permission is denied in iOS Settings.")
        case .restricted:
            return String(localized: "Location permission is restricted on this device.")
        case .authorizedWhenInUse where self.selectedMode == .always:
            return String(localized: "iOS currently allows location only while using the app.")
        case .authorizedWhenInUse, .authorizedAlways:
            return nil
        default:
            return String(localized: "GoodClaw cannot determine the current iOS location permission.")
        }
    }

    func toggleAction(defaultEnabledMode: GoodClawLocationMode = .whileUsing) -> LocationSettingsAction {
        if self.sharingControlIsOn {
            return .setMode(.off)
        }
        let mode = self.selectedMode == .off ? defaultEnabledMode : self.selectedMode
        return self.enableAction(mode: mode)
    }

    func accessLevelAction(mode: GoodClawLocationMode) -> LocationSettingsAction {
        self.enableAction(mode: mode)
    }

    private func enableAction(mode: GoodClawLocationMode) -> LocationSettingsAction {
        if !self.summary.locationServicesEnabled {
            return .openAppSettings(mode)
        }

        switch self.summary.authorizationStatus {
        case .denied, .restricted:
            return .openAppSettings(mode)
        default:
            return .setMode(mode)
        }
    }
}

extension GoodClawLocationMode {
    var locationAccessLevelText: String? {
        switch self {
        case .off:
            nil
        case .whileUsing:
            String(localized: "While Using the App")
        case .always:
            String(localized: "Always")
        }
    }
}
