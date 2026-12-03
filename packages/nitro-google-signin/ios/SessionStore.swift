internal import Foundation
internal import GoogleSignIn
internal import os
internal import Security

/// Keeps the signed-in session in the Keychain, so `getCurrentUser` works right after launch.
/// GoogleSignIn holds its user only in memory until an asynchronous restore.
///
/// Accessed only on the main thread, where NitroUI runs JavaScript.
enum SessionStore {
  private static let logger = Logger(subsystem: "com.margelo.nitro.googlesignin", category: "SessionStore")
  private static let item: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrService as String: "com.margelo.nitro.googlesignin",
    kSecAttrAccount as String: "session",
  ]
  private static var loaded = false
  private static var session: GoogleSession?

  /// The stored session. The first read of a launch drops it when GoogleSignIn kept no sign-in: Keychain items
  /// survive a reinstall, but GoogleSignIn removes its own on the first launch after one.
  static func load() -> GoogleSession? {
    if loaded {
      return session
    }
    loaded = true
    guard GIDSignIn.sharedInstance.hasPreviousSignIn() else {
      clear()
      return nil
    }
    session = read()
    return session
  }

  /// Stores the session without its server auth code. Keeps it in memory when the Keychain rejects it.
  static func save(_ session: GoogleSession) {
    let stored = StoredSession(session)
    self.session = stored.session
    loaded = true
    do {
      let data = try JSONEncoder().encode(stored)
      let attributes: [String: Any] = [
        kSecValueData as String: data,
        kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
      ]
      var status = SecItemUpdate(item as CFDictionary, attributes as CFDictionary)
      if status == errSecItemNotFound {
        let newItem = item.merging(attributes) { _, new in new }
        status = SecItemAdd(newItem as CFDictionary, nil)
      }
      if status != errSecSuccess {
        logger.warning("Could not store the Google session (OSStatus \(status)); it lasts until the app quits.")
      }
    } catch {
      logger.warning("Could not encode the Google session: \(error.localizedDescription)")
    }
  }

  static func clear() {
    session = nil
    loaded = true
    SecItemDelete(item as CFDictionary)
  }

  private static func read() -> GoogleSession? {
    var query = item
    query[kSecReturnData as String] = true
    query[kSecMatchLimit as String] = kSecMatchLimitOne
    var result: CFTypeRef?
    guard SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess, let data = result as? Data else {
      return nil
    }
    do {
      return try JSONDecoder().decode(StoredSession.self, from: data).session
    } catch {
      logger.warning("Discarding a malformed stored Google session.")
      SecItemDelete(item as CFDictionary)
      return nil
    }
  }
}
