internal import Foundation

extension Bundle {
  /// A non-empty string from the bundle's `Info.plist`.
  func infoString(forKey key: String) -> String? {
    guard let value = object(forInfoDictionaryKey: key) as? String, !value.isEmpty else {
      return nil
    }
    return value
  }
}
