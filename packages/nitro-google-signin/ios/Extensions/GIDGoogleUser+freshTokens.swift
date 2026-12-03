internal import AppAuthCore
internal import GoogleSignIn
internal import GTMAppAuth

extension GIDGoogleUser {
  /// Returns the ID and access tokens, refreshing them when they expire soon or were invalidated
  /// with `invalidateAccessToken(_:)`.
  @MainActor
  func freshTokens() async throws -> GoogleTokens {
    guard let session = fetcherAuthorizer as? AuthSession else {
      let user = try await refreshTokensIfNeeded()
      return try GoogleTokens(idToken: user.idToken?.tokenString, accessToken: user.accessToken.tokenString)
    }
    return try await withCheckedThrowingContinuation { continuation in
      // AppAuth calls this on the main queue.
      session.authState.performAction { accessToken, idToken, error in
        if let error {
          continuation.resume(throwing: GoogleSignInError.signInFailed(error))
          return
        }
        do {
          continuation.resume(returning: try GoogleTokens(idToken: idToken, accessToken: accessToken))
        } catch {
          continuation.resume(throwing: error)
        }
      }
    }
  }
}
