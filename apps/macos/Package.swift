// swift-tools-version: 6.2
// Package manifest for the GoodClaw macOS companion (menu bar app + IPC library).

import PackageDescription

let package = Package(
    name: "GoodClaw",
    platforms: [
        .macOS(.v15),
    ],
    products: [
        .library(name: "GoodClawIPC", targets: ["GoodClawIPC"]),
        .library(name: "GoodClawDiscovery", targets: ["GoodClawDiscovery"]),
        .executable(name: "GoodClaw", targets: ["GoodClaw"]),
        .executable(name: "goodclaw-mac", targets: ["GoodClawMacCLI"]),
    ],
    dependencies: [
        .package(url: "https://github.com/sindresorhus/KeyboardShortcuts", exact: "3.0.1"),
        .package(url: "https://github.com/orchetect/MenuBarExtraAccess", exact: "1.3.1"),
        .package(url: "https://github.com/swiftlang/swift-subprocess.git", from: "0.4.0"),
        .package(url: "https://github.com/apple/swift-log.git", from: "1.12.0"),
        .package(url: "https://github.com/sparkle-project/Sparkle", from: "2.9.0"),
        .package(
            url: "https://github.com/openclaw/Peekaboo.git",
            revision: "a2fb16764a7d1c53bf696127c287ba32703f614f"),
        .package(url: "https://github.com/pointfreeco/swift-concurrency-extras", from: "1.3.1"),
        .package(path: "../shared/GoodClawKit"),
        .package(path: "../shared/GoodClawMLXTTSProtocol"),
        .package(path: "../swabble"),
    ],
    targets: [
        .target(
            name: "GoodClawCameraPTZNative",
            path: "Sources/GoodClawCameraPTZNative",
            publicHeadersPath: "include",
            linkerSettings: [
                .linkedFramework("CoreFoundation"),
                .linkedFramework("IOKit"),
            ]),
        .target(
            name: "GoodClawIPC",
            dependencies: [],
            swiftSettings: [
                .enableUpcomingFeature("StrictConcurrency"),
            ]),
        .target(
            name: "GoodClawDiscovery",
            dependencies: [
                .product(name: "GoodClawKit", package: "GoodClawKit"),
                .product(name: "Subprocess", package: "swift-subprocess"),
            ],
            path: "Sources/GoodClawDiscovery",
            swiftSettings: [
                .enableUpcomingFeature("StrictConcurrency"),
            ]),
        .executableTarget(
            name: "GoodClaw",
            dependencies: [
                "GoodClawIPC",
                "GoodClawDiscovery",
                "GoodClawCameraPTZNative",
                .product(name: "GoodClawNativeState", package: "GoodClawKit"),
                .product(name: "GoodClawKit", package: "GoodClawKit"),
                .product(name: "GoodClawChatUI", package: "GoodClawKit"),
                .product(name: "GoodClawMLXTTSProtocol", package: "GoodClawMLXTTSProtocol"),
                .product(name: "GoodClawProtocol", package: "GoodClawKit"),
                .product(name: "SwabbleKit", package: "swabble"),
                .product(name: "MenuBarExtraAccess", package: "MenuBarExtraAccess"),
                .product(name: "Subprocess", package: "swift-subprocess"),
                .product(name: "Logging", package: "swift-log"),
                .product(name: "Sparkle", package: "Sparkle"),
                .product(name: "PeekabooBridge", package: "Peekaboo"),
                .product(name: "PeekabooAutomationKit", package: "Peekaboo"),
                .product(name: "ConcurrencyExtras", package: "swift-concurrency-extras"),
                .product(name: "KeyboardShortcuts", package: "KeyboardShortcuts"),
            ],
            exclude: [
                "Resources/Info.plist",
                "Resources/Localizable.xcstrings",
            ],
            resources: [
                .copy("Resources/GoodClaw.icns"),
                .copy("Resources/DeviceModels"),
                .copy("Resources/ProviderIcons"),
            ],
            swiftSettings: [
                .enableUpcomingFeature("StrictConcurrency"),
            ]),
        .executableTarget(
            name: "GoodClawMacCLI",
            dependencies: [
                "GoodClawDiscovery",
                .product(name: "GoodClawKit", package: "GoodClawKit"),
                .product(name: "GoodClawProtocol", package: "GoodClawKit"),
            ],
            path: "Sources/GoodClawMacCLI",
            swiftSettings: [
                .enableUpcomingFeature("StrictConcurrency"),
            ]),
        .testTarget(
            name: "GoodClawIPCTests",
            dependencies: [
                "GoodClawIPC",
                "GoodClaw",
                "GoodClawMacCLI",
                "GoodClawDiscovery",
                .product(name: "GoodClawChatUI", package: "GoodClawKit"),
                .product(name: "GoodClawKit", package: "GoodClawKit"),
                .product(name: "GoodClawMLXTTSProtocol", package: "GoodClawMLXTTSProtocol"),
                .product(name: "GoodClawProtocol", package: "GoodClawKit"),
                .product(name: "SwabbleKit", package: "swabble"),
            ],
            swiftSettings: [
                .enableUpcomingFeature("StrictConcurrency"),
                .enableExperimentalFeature("SwiftTesting"),
            ]),
    ])
