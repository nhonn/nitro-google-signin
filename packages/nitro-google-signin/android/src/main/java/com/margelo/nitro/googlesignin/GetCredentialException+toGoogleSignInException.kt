package com.margelo.nitro.googlesignin

import androidx.credentials.exceptions.GetCredentialException

/** Classifies a failed Credential Manager request for JavaScript. */
internal fun GetCredentialException.toGoogleSignInException(): GoogleSignInException {
  val detail = errorMessage?.toString()?.takeIf { it.isNotBlank() } ?: message ?: "Credential Manager could not sign in."
  if (isDeveloperError) return GoogleSignInException.developerError(detail, this)
  return GoogleSignInException.signInFailed(detail, this)
}
