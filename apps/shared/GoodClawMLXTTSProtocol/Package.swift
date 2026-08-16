// swift-tools-version: 6.2

import PackageDescription

let package = Package(
    name: "GoodClawMLXTTSProtocol",
    platforms: [
        .macOS(.v15),
    ],
    products: [
        .library(name: "GoodClawMLXTTSProtocol", targets: ["GoodClawMLXTTSProtocol"]),
    ],
    targets: [
        .target(name: "GoodClawMLXTTSProtocol"),
        .testTarget(
            name: "GoodClawMLXTTSProtocolTests",
            dependencies: ["GoodClawMLXTTSProtocol"]),
    ])
