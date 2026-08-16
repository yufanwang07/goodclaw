import Foundation
import GoodClawProtocol

enum GatewayConnectPayload {
    static func makeClient(
        options: GatewayConnectOptions,
        displayName: String,
        platform: String) -> [String: GoodClawProtocol.AnyCodable]
    {
        var client: [String: GoodClawProtocol.AnyCodable] = [
            "id": GoodClawProtocol.AnyCodable(options.clientId),
            "displayName": GoodClawProtocol.AnyCodable(displayName),
            "version": GoodClawProtocol.AnyCodable(
                Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "dev"),
            "platform": GoodClawProtocol.AnyCodable(platform),
            "mode": GoodClawProtocol.AnyCodable(options.clientMode),
            "instanceId": GoodClawProtocol.AnyCodable(InstanceIdentity.instanceId),
            "deviceFamily": GoodClawProtocol.AnyCodable(InstanceIdentity.deviceFamily),
        ]
        if let model = InstanceIdentity.modelIdentifier {
            client["modelIdentifier"] = GoodClawProtocol.AnyCodable(model)
        }
        return client
    }
}
