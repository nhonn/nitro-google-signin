internal import Foundation
internal import GoogleSignIn
internal import NitroModules
internal import UIKit

final class HybridGoogleSignIn: HybridGoogleSignInSpec {
  /// Set by `configure`. NitroUI runs JavaScript on the main thread, and Google Sign-In completes on it,
  /// so the main thread owns this state.
  private static var configuration: ResolvedConfiguration?
  /// Whether a sign-in or consent flow is running. Main thread only, like `configuration`.
  private static var interactiveCallRunning = false

  static func configure(configuration: GoogleSignInConfiguration?) throws {
    let resolved = try ResolvedConfiguration(configuration)
    // Write-once diagnostic name reported to Google, see `GIDSignIn.wrapperIdentifier`.
    GIDSignIn.wrapperIdentifier = "nitro-google-signin"
    GIDSignIn.sharedInstance.configuration = resolved.signInConfiguration
    Self.configuration = resolved
  }

  static func checkPlayServices(showResolutionDialog: Bool?) throws -> any Promise<Void> {
    // Google Play services exist only on Android.
    return .resolved()
  }

  static func signIn() throws -> any Promise<SignInResult> {
    return .async { @MainActor in
      try await interactive {
        _ = try requireConfiguration()
        let signIn = GIDSignIn.sharedInstance
        if let user = signIn.currentUser {
          return SignInResult(type: .success, session: remember(user, serverAuthCode: nil))
        }
        do {
          let user = try await signIn.restorePreviousSignIn()
          return SignInResult(type: .success, session: remember(user, serverAuthCode: nil))
        } catch {
          guard let result = SignInResult(gidSignInError: error) else {
            throw GoogleSignInError.signInFailed(error)
          }
          if result.type == .nosavedcredential {
            SessionStore.clear()
          }
          return result
        }
      }
    }
  }

  static func createAccount() throws -> any Promise<SignInResult> {
    return presentSignIn()
  }

  static func presentExplicitSignIn() throws -> any Promise<SignInResult> {
    return presentSignIn()
  }

  static func requestScopes(scopes: [String]) throws -> any Promise<AuthorizationResult> {
    return .async { @MainActor in
      try await interactive {
        let configuration = try requireConfiguration()
        try configuration.validateCallbackScheme()
        let user = try await restoredUser()
        guard let presenter = UIApplication.shared.topViewController else {
          throw GoogleSignInError.noPresenter
        }
        let result: GIDSignInResult
        do {
          if configuration.requestOfflineAccess {
            // A new sign-in uses the current configuration's server client ID, which a restored user may lack.
            result = try await GIDSignIn.sharedInstance.signIn(
              withPresenting: presenter,
              hint: user.profile?.email,
              additionalScopes: scopes,
              nonce: configuration.makeNonce()
            )
          } else {
            result = try await user.addScopes(scopes, presenting: presenter)
          }
        } catch let error as NSError where error.domain == kGIDSignInErrorDomain {
          switch error.code {
          case GIDSignInError.scopesAlreadyGranted.rawValue:
            return AuthorizationResult(
              accessToken: user.accessToken.tokenString,
              serverAuthCode: nil,
              scopes: user.grantedScopes ?? []
            )
          case GIDSignInError.canceled.rawValue:
            throw GoogleSignInError.consentCancelled
          default:
            throw GoogleSignInError.signInFailed(error)
          }
        }
        let session = remember(result.user, serverAuthCode: nil)
        return AuthorizationResult(
          accessToken: result.user.accessToken.tokenString,
          serverAuthCode: configuration.serverAuthCode(from: result),
          scopes: session.scopes
        )
      }
    }
  }

  static func getCurrentUser() throws -> GoogleSession? {
    if let user = GIDSignIn.sharedInstance.currentUser {
      return user.toGoogleSession(serverAuthCode: nil)
    }
    return SessionStore.load()
  }

  static func getTokens() throws -> any Promise<GoogleTokens> {
    return .async { @MainActor in
      let user = try await restoredUser()
      let tokens = try await user.freshTokens()
      // A refresh replaces the ID token, so the stored session keeps the new one for the next launch.
      let session = user.toGoogleSession(serverAuthCode: nil)
      SessionStore.save(
        GoogleSession(user: session.user, scopes: session.scopes, idToken: tokens.idToken, serverAuthCode: nil)
      )
      return tokens
    }
  }

  static func clearCachedAccessToken(accessToken: String) throws -> any Promise<Void> {
    return .async { @MainActor in
      // Without a user in memory, the SDK holds no access token to discard.
      try GIDSignIn.sharedInstance.currentUser?.invalidateAccessToken(accessToken)
    }
  }

  static func signOut() throws -> any Promise<Void> {
    return .async { @MainActor in
      GIDSignIn.sharedInstance.signOut()
      SessionStore.clear()
    }
  }

  static func revokeAccess() throws -> any Promise<Void> {
    return .async { @MainActor in
      // Restoring refreshes the tokens, which the revocation request needs.
      _ = try await restoredUser()
      do {
        try await GIDSignIn.sharedInstance.disconnect()
      } catch {
        throw GoogleSignInError.revokeAccessFailed(error)
      }
      SessionStore.clear()
    }
  }

  private static func requireConfiguration() throws -> ResolvedConfiguration {
    guard let configuration = Self.configuration else {
      throw GoogleSignInError.notConfigured
    }
    return configuration
  }

  /// Stores the user's session for the next launch and returns it with the server auth code.
  @MainActor
  private static func remember(_ user: GIDGoogleUser, serverAuthCode: String?) -> GoogleSession {
    let session = user.toGoogleSession(serverAuthCode: serverAuthCode)
    SessionStore.save(session)
    return session
  }

  /// The SDK's user. After launch, GoogleSignIn holds it only once restored from its Keychain, which needs no UI.
  @MainActor
  private static func restoredUser() async throws -> GIDGoogleUser {
    let signIn = GIDSignIn.sharedInstance
    if let user = signIn.currentUser {
      return user
    }
    guard signIn.hasPreviousSignIn() else {
      SessionStore.clear()
      throw GoogleSignInError.signInRequired
    }
    do {
      let user = try await signIn.restorePreviousSignIn()
      _ = remember(user, serverAuthCode: nil)
      return user
    } catch {
      if SignInResult(gidSignInError: error)?.type == .nosavedcredential {
        SessionStore.clear()
        throw GoogleSignInError.signInRequired
      }
      throw GoogleSignInError.signInFailed(error)
    }
  }

  /// Runs `body` unless another sign-in or consent flow is running, since both would present over the same view controller.
  @MainActor
  private static func interactive<Result>(_ body: () async throws -> Result) async throws -> Result {
    // The check and the flag update run on the main actor before the first suspension, so no call slips between them.
    guard !interactiveCallRunning else {
      throw GoogleSignInError.inProgress
    }
    interactiveCallRunning = true
    defer { interactiveCallRunning = false }
    return try await body()
  }

  /// Shows Google's interactive sign-in, where the user can pick or add any account.
  private static func presentSignIn() -> any Promise<SignInResult> {
    return .async { @MainActor in
      try await interactive {
        let configuration = try requireConfiguration()
        try configuration.validateCallbackScheme()
        guard let presenter = UIApplication.shared.topViewController else {
          throw GoogleSignInError.noPresenter
        }
        do {
          let result = try await GIDSignIn.sharedInstance.signIn(
            withPresenting: presenter,
            hint: nil,
            additionalScopes: configuration.additionalScopes,
            nonce: configuration.makeNonce()
          )
          let session = remember(result.user, serverAuthCode: configuration.serverAuthCode(from: result))
          return SignInResult(type: .success, session: session)
        } catch {
          if let result = SignInResult(gidSignInError: error) {
            return result
          }
          throw GoogleSignInError.signInFailed(error)
        }
      }
    }
  }
}
