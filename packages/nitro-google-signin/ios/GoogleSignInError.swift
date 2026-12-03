internal import Foundation

/// A failure reported to JavaScript.
///
/// Nitro passes only `String(describing:)` of a Swift error to JavaScript, so the description starts with
/// a `[CODE]` tag that `getGoogleSignInErrorCode` reads back.
struct GoogleSignInError: Error, CustomStringConvertible {
  let code: String
  let message: String

  var description: String {
    return "[\(code)] \(message)"
  }

  static let notConfigured = GoogleSignInError(
    code: "NOT_CONFIGURED",
    message: "Call GoogleSignIn.configure() before signing in."
  )

  static let noPresenter = GoogleSignInError(
    code: "NO_PRESENTER",
    message: "No foreground view controller can present the Google sign-in UI."
  )

  static let signInRequired = GoogleSignInError(
    code: "SIGN_IN_REQUIRED",
    message: "No Google user is signed in."
  )

  static let inProgress = GoogleSignInError(
    code: "IN_PROGRESS",
    message: "Another Google sign-in or consent flow is already running."
  )

  static let consentCancelled = GoogleSignInError(
    code: "SIGN_IN_CANCELLED",
    message: "The user declined to grant the requested scopes."
  )

  static func missingClientID(_ detail: String) -> GoogleSignInError {
    return GoogleSignInError(code: "NOT_CONFIGURED", message: detail)
  }

  static func missingURLScheme(_ scheme: String) -> GoogleSignInError {
    return GoogleSignInError(
      code: "DEVELOPER_ERROR",
      message: "Info.plist does not register the URL scheme \(scheme). Add the reversed iOS client ID to CFBundleURLTypes."
    )
  }

  static func signInFailed(_ error: Error) -> GoogleSignInError {
    return GoogleSignInError(code: "SIGN_IN_FAILED", message: error.localizedDescription)
  }

  static func signInFailed(message: String) -> GoogleSignInError {
    return GoogleSignInError(code: "SIGN_IN_FAILED", message: message)
  }

  static func revokeAccessFailed(_ error: Error) -> GoogleSignInError {
    return GoogleSignInError(code: "REVOKE_ACCESS_FAILED", message: error.localizedDescription)
  }
}
