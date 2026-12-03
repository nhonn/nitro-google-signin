internal import Foundation

extension Bundle {
  /// Whether `CFBundleURLTypes` in the bundle's `Info.plist` lists the URL scheme, ignoring case.
  func registersURLScheme(_ scheme: String) -> Bool {
    let types = object(forInfoDictionaryKey: "CFBundleURLTypes") as? [[String: Any]] ?? []
    return types.contains { type in
      let schemes = type["CFBundleURLSchemes"] as? [String] ?? []
      return schemes.contains { $0.caseInsensitiveCompare(scheme) == .orderedSame }
    }
  }
}
