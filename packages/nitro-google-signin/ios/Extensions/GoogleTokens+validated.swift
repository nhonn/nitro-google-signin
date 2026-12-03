extension GoogleTokens {
  /// Creates tokens from optional native values, throwing when Google returned no token.
  init(idToken: String?, accessToken: String?) throws {
    guard let idToken, !idToken.isEmpty else {
      throw GoogleSignInError.signInFailed(message: "Google returned no ID token.")
    }
    guard let accessToken, !accessToken.isEmpty else {
      throw GoogleSignInError.signInFailed(message: "Google returned no access token.")
    }
    self.init(idToken: idToken, accessToken: accessToken)
  }
}
