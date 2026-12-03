internal import Foundation

extension Bundle {
  /// Reads a string from the bundle's `GoogleService-Info.plist`, if it has one.
  func googleServiceValue(forKey key: String) -> String? {
    guard let url = url(forResource: "GoogleService-Info", withExtension: "plist"),
      let values = NSDictionary(contentsOf: url),
      let value = values[key] as? String,
      !value.isEmpty
    else {
      return nil
    }
    return value
  }
}
