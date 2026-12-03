internal import Foundation
internal import GoogleSignIn

extension SignInResult {
  /// The result for a Google Sign-In error that is an expected outcome rather than a failure,
  /// or `nil` when the error must be thrown.
  init?(gidSignInError error: Error) {
    let error = error as NSError
    guard error.domain == kGIDSignInErrorDomain else {
      return nil
    }
    switch error.code {
    case GIDSignInError.canceled.rawValue:
      self.init(type: .cancelled, session: nil)
    case GIDSignInError.hasNoAuthInKeychain.rawValue:
      self.init(type: .nosavedcredential, session: nil)
    default:
      return nil
    }
  }
}
