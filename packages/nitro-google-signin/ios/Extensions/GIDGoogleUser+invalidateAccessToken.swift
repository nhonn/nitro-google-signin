internal import AppAuthCore
internal import GoogleSignIn
internal import GTMAppAuth

extension GIDGoogleUser {
  /// Marks the access token as stale so `freshTokens()` fetches a new one. Ignores tokens this user no longer holds.
  @MainActor
  func invalidateAccessToken(_ token: String) throws {
    guard accessToken.tokenString == token else {
      return
    }
    guard let session = fetcherAuthorizer as? AuthSession else {
      throw GoogleSignInError.signInFailed(message: "The Google Sign-In token state is unavailable.")
    }
    session.authState.setNeedsTokenRefresh()
  }
}
