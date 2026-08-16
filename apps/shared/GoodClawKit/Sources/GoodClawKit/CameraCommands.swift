import Foundation

public enum GoodClawCameraCommand: String, Codable, Sendable {
    case list = "camera.list"
    case snap = "camera.snap"
    case clip = "camera.clip"
    case ptzStatus = "camera.ptz.status"
    case ptzControl = "camera.ptz.control"
}

public enum GoodClawCameraPTZOperation: String, Codable, Sendable {
    case set
    case move
    case home
}

public struct GoodClawCameraPTZAxisValues: Codable, Sendable, Equatable {
    public var panDegrees: Double?
    public var tiltDegrees: Double?
    public var zoomPercent: Double?

    public init(
        panDegrees: Double? = nil,
        tiltDegrees: Double? = nil,
        zoomPercent: Double? = nil)
    {
        self.panDegrees = panDegrees
        self.tiltDegrees = tiltDegrees
        self.zoomPercent = zoomPercent
    }
}

public struct GoodClawCameraPTZStatusParams: Codable, Sendable, Equatable {
    public var deviceId: String

    public init(deviceId: String) {
        self.deviceId = deviceId
    }
}

public struct GoodClawCameraPTZControlParams: Codable, Sendable, Equatable {
    public var deviceId: String
    public var operation: GoodClawCameraPTZOperation
    public var target: GoodClawCameraPTZAxisValues?
    public var delta: GoodClawCameraPTZAxisValues?

    public init(
        deviceId: String,
        operation: GoodClawCameraPTZOperation,
        target: GoodClawCameraPTZAxisValues? = nil,
        delta: GoodClawCameraPTZAxisValues? = nil)
    {
        self.deviceId = deviceId
        self.operation = operation
        self.target = target
        self.delta = delta
    }
}

public enum GoodClawCameraFacing: String, Codable, Sendable {
    case back
    case front
}

public enum GoodClawCameraImageFormat: String, Codable, Sendable {
    case jpg
    case jpeg
}

public enum GoodClawCameraVideoFormat: String, Codable, Sendable {
    case mp4
}

public struct GoodClawCameraSnapParams: Codable, Sendable, Equatable {
    public var facing: GoodClawCameraFacing?
    public var maxWidth: Int?
    public var quality: Double?
    public var format: GoodClawCameraImageFormat?
    public var deviceId: String?
    public var delayMs: Int?

    public init(
        facing: GoodClawCameraFacing? = nil,
        maxWidth: Int? = nil,
        quality: Double? = nil,
        format: GoodClawCameraImageFormat? = nil,
        deviceId: String? = nil,
        delayMs: Int? = nil)
    {
        self.facing = facing
        self.maxWidth = maxWidth
        self.quality = quality
        self.format = format
        self.deviceId = deviceId
        self.delayMs = delayMs
    }
}

public struct GoodClawCameraClipParams: Codable, Sendable, Equatable {
    public var facing: GoodClawCameraFacing?
    public var durationMs: Int?
    public var includeAudio: Bool?
    public var format: GoodClawCameraVideoFormat?
    public var deviceId: String?

    public init(
        facing: GoodClawCameraFacing? = nil,
        durationMs: Int? = nil,
        includeAudio: Bool? = nil,
        format: GoodClawCameraVideoFormat? = nil,
        deviceId: String? = nil)
    {
        self.facing = facing
        self.durationMs = durationMs
        self.includeAudio = includeAudio
        self.format = format
        self.deviceId = deviceId
    }
}
