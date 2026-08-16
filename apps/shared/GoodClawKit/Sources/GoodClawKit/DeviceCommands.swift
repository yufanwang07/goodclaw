import Foundation

public enum GoodClawDeviceCommand: String, Codable, Sendable {
    case status = "device.status"
    case info = "device.info"
}

public enum GoodClawBatteryState: String, Codable, Sendable {
    case unknown
    case unplugged
    case charging
    case full
}

public enum GoodClawThermalState: String, Codable, Sendable {
    case nominal
    case fair
    case serious
    case critical
}

public enum GoodClawNetworkPathStatus: String, Codable, Sendable {
    case satisfied
    case unsatisfied
    case requiresConnection
}

public enum GoodClawNetworkInterfaceType: String, Codable, Sendable {
    case wifi
    case cellular
    case wired
    case other
}

public struct GoodClawBatteryStatusPayload: Codable, Sendable, Equatable {
    public var level: Double?
    public var state: GoodClawBatteryState
    public var lowPowerModeEnabled: Bool

    public init(level: Double?, state: GoodClawBatteryState, lowPowerModeEnabled: Bool) {
        self.level = level
        self.state = state
        self.lowPowerModeEnabled = lowPowerModeEnabled
    }
}

public struct GoodClawThermalStatusPayload: Codable, Sendable, Equatable {
    public var state: GoodClawThermalState

    public init(state: GoodClawThermalState) {
        self.state = state
    }
}

public struct GoodClawStorageStatusPayload: Codable, Sendable, Equatable {
    public var totalBytes: Int64
    public var freeBytes: Int64
    public var usedBytes: Int64

    public init(totalBytes: Int64, freeBytes: Int64, usedBytes: Int64) {
        self.totalBytes = totalBytes
        self.freeBytes = freeBytes
        self.usedBytes = usedBytes
    }
}

public struct GoodClawNetworkStatusPayload: Codable, Sendable, Equatable {
    public var status: GoodClawNetworkPathStatus
    public var isExpensive: Bool
    public var isConstrained: Bool
    public var interfaces: [GoodClawNetworkInterfaceType]

    public init(
        status: GoodClawNetworkPathStatus,
        isExpensive: Bool,
        isConstrained: Bool,
        interfaces: [GoodClawNetworkInterfaceType])
    {
        self.status = status
        self.isExpensive = isExpensive
        self.isConstrained = isConstrained
        self.interfaces = interfaces
    }
}

public struct GoodClawDeviceStatusPayload: Codable, Sendable, Equatable {
    public var battery: GoodClawBatteryStatusPayload
    public var thermal: GoodClawThermalStatusPayload
    public var storage: GoodClawStorageStatusPayload
    public var network: GoodClawNetworkStatusPayload
    public var uptimeSeconds: Double

    public init(
        battery: GoodClawBatteryStatusPayload,
        thermal: GoodClawThermalStatusPayload,
        storage: GoodClawStorageStatusPayload,
        network: GoodClawNetworkStatusPayload,
        uptimeSeconds: Double)
    {
        self.battery = battery
        self.thermal = thermal
        self.storage = storage
        self.network = network
        self.uptimeSeconds = uptimeSeconds
    }
}

public struct GoodClawDeviceInfoPayload: Codable, Sendable, Equatable {
    public var deviceName: String
    public var modelIdentifier: String
    public var systemName: String
    public var systemVersion: String
    public var appVersion: String
    public var appBuild: String
    public var locale: String

    public init(
        deviceName: String,
        modelIdentifier: String,
        systemName: String,
        systemVersion: String,
        appVersion: String,
        appBuild: String,
        locale: String)
    {
        self.deviceName = deviceName
        self.modelIdentifier = modelIdentifier
        self.systemName = systemName
        self.systemVersion = systemVersion
        self.appVersion = appVersion
        self.appBuild = appBuild
        self.locale = locale
    }
}
