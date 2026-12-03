internal import CryptoKit
internal import Foundation
internal import GoogleSignIn

/// The OAuth clients and request options of the last `GoogleSignIn.configure` call.
struct ResolvedConfiguration: Sendable {
  let clientID: String
  let serverClientID: String
  let hostedDomain: String?
  let nonce: String?
  let scopes: [String]
  let requestOfflineAccess: Bool

  /// Client IDs left out fall back to Google's `Info.plist` keys, then to Firebase's `GoogleService-Info.plist`.
  /// An empty client ID is a mistake, not a request for the fallback, so it throws.
  init(_ configuration: GoogleSignInConfiguration?, bundle: Bundle = .main) throws {
    if let webClientId = configuration?.webClientId {
      guard !webClientId.isEmpty else {
        throw GoogleSignInError.missingClientID("webClientId is empty.")
      }
      serverClientID = webClientId
    } else {
      guard let infoValue = bundle.infoString(forKey: "GIDServerClientID") else {
        throw GoogleSignInError.missingClientID("Pass webClientId, or add GIDServerClientID to Info.plist.")
      }
      serverClientID = infoValue
    }
    if let iosClientId = configuration?.iosClientId {
      guard !iosClientId.isEmpty else {
        throw GoogleSignInError.missingClientID("iosClientId is empty.")
      }
      clientID = iosClientId
    } else {
      guard let fileValue = bundle.infoString(forKey: "GIDClientID") ?? bundle.googleServiceValue(forKey: "CLIENT_ID") else {
        throw GoogleSignInError.missingClientID(
          "Pass iosClientId, or add GIDClientID to Info.plist or CLIENT_ID to GoogleService-Info.plist."
        )
      }
      clientID = fileValue
    }
    hostedDomain = configuration?.hostedDomain
    nonce = configuration?.nonce
    scopes = configuration?.scopes ?? []
    requestOfflineAccess = configuration?.requestOfflineAccess ?? false
  }

  var signInConfiguration: GIDConfiguration {
    return GIDConfiguration(
      clientID: clientID,
      serverClientID: serverClientID,
      hostedDomain: hostedDomain,
      openIDRealm: nil
    )
  }

  /// The configured scopes, or `nil` to request only the basic profile scopes.
  var additionalScopes: [String]? {
    return scopes.isEmpty ? nil : scopes
  }

  /// Throws when Google cannot return to the app. GoogleSignIn raises an Objective-C exception,
  /// which Swift cannot catch, when the reversed client ID is not a registered URL scheme.
  func validateCallbackScheme(in bundle: Bundle = .main) throws {
    let components = clientID.split(separator: ".").reversed()
    let scheme = components.joined(separator: ".")
    guard bundle.registersURLScheme(scheme) else {
      throw GoogleSignInError.missingURLScheme(scheme)
    }
  }

  /// The configured nonce, or a new random one for each request.
  func makeNonce() -> String {
    if let nonce, !nonce.isEmpty {
      return nonce
    }
    let random = Data(UUID().uuidString.utf8)
    let digest = SHA256.hash(data: random)
    return digest.map { String(format: "%02x", $0) }.joined()
  }

  /// Returns the server auth code only when offline access was requested.
  func serverAuthCode(from result: GIDSignInResult) -> String? {
    return requestOfflineAccess ? result.serverAuthCode : nil
  }
}
