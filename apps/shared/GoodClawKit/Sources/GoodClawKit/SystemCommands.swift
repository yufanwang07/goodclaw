import Foundation

public enum GoodClawSystemCommand: String, Codable, Sendable {
    case run = "system.run"
    case which = "system.which"
    case notify = "system.notify"
    case execApprovalsGet = "system.execApprovals.get"
    case execApprovalsSet = "system.execApprovals.set"
}

public enum GoodClawFileSystemCommand: String, Codable, Sendable {
    case listDir = "fs.listDir"
}

public enum GoodClawNotificationPriority: String, Codable, Sendable {
    case passive
    case active
    case timeSensitive
}

public enum GoodClawNotificationDelivery: String, Codable, Sendable {
    case system
    case overlay
    case auto
}

public struct GoodClawSystemNotifyParams: Codable, Sendable, Equatable {
    public var title: String
    public var body: String
    public var sound: String?
    public var priority: GoodClawNotificationPriority?
    public var delivery: GoodClawNotificationDelivery?

    public init(
        title: String,
        body: String,
        sound: String? = nil,
        priority: GoodClawNotificationPriority? = nil,
        delivery: GoodClawNotificationDelivery? = nil)
    {
        self.title = title
        self.body = body
        self.sound = sound
        self.priority = priority
        self.delivery = delivery
    }
}
