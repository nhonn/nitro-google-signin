internal import GoogleSignIn

extension GIDGoogleUser {
  /// Converts the user to the `GoogleSession` returned to JavaScript.
  func toGoogleSession(serverAuthCode: String?) -> GoogleSession {
    let profile = self.profile
    let user = GoogleUser(
      id: userID ?? "",
      email: profile?.email,
      name: profile?.name,
      givenName: profile?.givenName,
      familyName: profile?.familyName,
      photo: profile?.imageURL(withDimension: 320)?.absoluteString
    )
    return GoogleSession(
      user: user,
      scopes: grantedScopes ?? [],
      idToken: idToken?.tokenString ?? "",
      serverAuthCode: serverAuthCode
    )
  }
}
