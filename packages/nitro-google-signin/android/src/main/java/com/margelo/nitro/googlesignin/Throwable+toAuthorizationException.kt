package com.margelo.nitro.googlesignin

import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.CommonStatusCodes

/** Classifies a failed `AuthorizationClient` request for JavaScript. */
internal fun Throwable.toAuthorizationException(): GoogleSignInException {
  if (this is GoogleSignInException) return this
  val detail = message ?: "Google could not authorize the requested scopes."
  if (isDeveloperError) return GoogleSignInException.developerError(detail, this)
  if (this is ApiException && statusCode == CommonStatusCodes.CANCELED) return GoogleSignInException.consentCancelled()
  return GoogleSignInException.signInFailed(detail, this)
}
