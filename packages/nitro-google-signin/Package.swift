// swift-tools-version: 6.4

import Foundation
import PackageDescription

let name = "NitroGoogleSignIn"
let generated = "nitrogen/generated"
let nitroDependencies: [Target.Dependency] = [
  .product(name: "NitroModules", package: "nitro-core")
]
let googleSignInDependencies: [Target.Dependency] = [
  .product(name: "GoogleSignIn", package: "GoogleSignIn-iOS"),
  // GoogleSignIn depends on these. They expose the token state that `clearCachedAccessToken` invalidates.
  // That state is internal to GoogleSignIn, so they stay on minor versions this package was tested with.
  .product(name: "GTMAppAuth", package: "GTMAppAuth"),
  .product(name: "AppAuthCore", package: "AppAuth-iOS"),
]
let cxxSettings: [CXXSetting] = [
  .define("DEBUG", .when(configuration: .debug)),
  .define("NDEBUG", .when(configuration: .release)),
  .disableWarning("nullability-extension"),
]
let swiftSources = ["ios", "\(generated)/apple/swift"]
let bridgeSources = ["c++", "NitroGoogleSignIn-Swift-Cxx-Bridge.cpp", "NitroGoogleSignInAutolinking.cpp"]

// Bare-host integration for NitroUI. Nitrogen generates the bindings; this manifest owns the targets.
// The NitroUI CLI evaluates it from `.nitro/native/app-nitrogooglesignin`, next to `../nitro-core`.
let package = Package(
  name: name,
  platforms: [.iOS(.v16)],
  products: [
    .library(name: name, targets: ["\(name)Cxx", name, "\(name)SwiftBridge"])
  ],
  dependencies: [
    .package(path: "../nitro-core"),
    .package(url: "https://github.com/google/GoogleSignIn-iOS.git", from: "10.1.0"),
    .package(url: "https://github.com/google/GTMAppAuth.git", .upToNextMinor(from: "6.0.0")),
    .package(url: "https://github.com/openid/AppAuth-iOS.git", .upToNextMinor(from: "3.0.0")),
  ],
  targets: [
    .target(
      name: "\(name)Cxx",
      dependencies: nitroDependencies,
      path: "\(generated)/shared/c++",
      exclude: ["include"],
      publicHeadersPath: "include",
      cxxSettings: cxxSettings
    ),
    .target(
      name: "\(name)AppleCxx",
      dependencies: [.target(name: "\(name)Cxx")] + nitroDependencies,
      path: "\(generated)/apple/\(name)AppleCxx",
      cxxSettings: cxxSettings
    ),
    .target(
      name: name,
      dependencies: [.target(name: "\(name)AppleCxx")] + nitroDependencies + googleSignInDependencies,
      path: ".",
      exclude: excludes(in: ".", keeping: swiftSources),
      sources: swiftSources,
      cxxSettings: cxxSettings,
      swiftSettings: [
        // NitroUI runs JavaScript on the main thread, so every entry point and Google Sign-In completion runs there.
        .swiftLanguageMode(.v5),
        .unsafeFlags(["-strict-concurrency=minimal"]),
        .enableUpcomingFeature("InternalImportsByDefault"),
        .enableUpcomingFeature("MemberImportVisibility"),
        .interoperabilityMode(.Cxx),
        .unsafeFlags(["-Xfrontend", "-clang-header-expose-decls=has-expose-attr-or-stdlib"]),
        .unsafeFlags([
          "-Xfrontend", "-clang-header-expose-module",
          "-Xfrontend", "NitroModules=NitroModules-Swift.h",
        ]),
      ]
    ),
    .target(
      name: "\(name)SwiftBridge",
      dependencies: [.target(name: name), .target(name: "\(name)AppleCxx")] + nitroDependencies,
      path: "\(generated)/apple",
      exclude: excludes(in: "\(generated)/apple", keeping: bridgeSources) + ["c++/include"],
      sources: bridgeSources,
      publicHeadersPath: "c++/include",
      cxxSettings: cxxSettings + [
        .unsafeFlags(["-I${GENERATED_MODULEMAP_DIR}", "-fno-modules"])
      ]
    ),
  ],
  cxxLanguageStandard: .cxx20
)

func excludes(in path: String, keeping sources: [String]) -> [String] {
  var parents: Set<String> = [""]
  for source in sources {
    var components = source.split(separator: "/").dropLast()
    while !components.isEmpty {
      parents.insert(components.joined(separator: "/"))
      components = components.dropLast()
    }
  }
  let root = URL(fileURLWithPath: Context.packageDirectory).appendingPathComponent(path)
  return parents.sorted().flatMap { parent in
    let entries =
      (try? FileManager.default.contentsOfDirectory(
        atPath: root.appendingPathComponent(parent).path)) ?? []
    return entries.sorted().compactMap { entry in
      let entryPath = parent.isEmpty ? entry : "\(parent)/\(entry)"
      return entry.hasPrefix(".") || sources.contains(entryPath) || parents.contains(entryPath)
        ? nil : entryPath
    }
  }
}
