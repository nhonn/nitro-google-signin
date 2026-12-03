package com.margelo.nitro.googlesignin

/**
 * A failure reported to JavaScript.
 *
 * fbjni sends `toString()` and the stack trace of a Kotlin exception to JavaScript,
 * so `toString()` starts with a `[CODE]` tag that `getGoogleSignInErrorCode` reads back.
 */
internal class GoogleSignInException(
  val code: String,
  message: String,
  cause: Throwable? = null,
) : Exception(message, cause) {
  override fun toString(): String = "[$code] $message"

  companion object {
    fun notConfigured(message: String = "Call GoogleSignIn.configure() before signing in."): GoogleSignInException =
      GoogleSignInException("NOT_CONFIGURED", message)

    fun noPresenter(): GoogleSignInException =
      GoogleSignInException("NO_PRESENTER", "No foreground Activity can present the Google sign-in UI.")

    /** [action] shows Google UI, which needs the NitroUI Activity in the foreground. */
    fun foregroundRequired(action: String): GoogleSignInException =
      GoogleSignInException("NO_PRESENTER", "$action needs the app in the foreground. Retry while it is visible.")

    fun inProgress(): GoogleSignInException =
      GoogleSignInException("IN_PROGRESS", "Another Google sign-in or consent flow is already running.")

    fun signInRequired(): GoogleSignInException =
      GoogleSignInException("SIGN_IN_REQUIRED", "No Google user is signed in.")

    fun consentCancelled(): GoogleSignInException =
      GoogleSignInException("SIGN_IN_CANCELLED", "The user declined to grant the requested scopes.")

    fun tokenRefreshCancelled(): GoogleSignInException =
      GoogleSignInException("SIGN_IN_CANCELLED", "The user dismissed the account sheet that refreshes the ID token.")

    fun signInFailed(message: String, cause: Throwable? = null): GoogleSignInException =
      GoogleSignInException("SIGN_IN_FAILED", message, cause)

    fun developerError(message: String, cause: Throwable? = null): GoogleSignInException =
      GoogleSignInException(
        "DEVELOPER_ERROR",
        "$message Check that the Android OAuth client has this package name and the SHA-1 fingerprints of the " +
          "debug, upload and Play App Signing keys, and that webClientId is the Web client ID.",
        cause,
      )
  }
}
