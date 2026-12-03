package com.margelo.nitro.googlesignin

import androidx.credentials.exceptions.GetCredentialException
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.CommonStatusCodes

// Google reports an OAuth client without this package name or signing certificate as
// `10: Developer console is not set up correctly` or status 28444, inside other error types.
private val developerErrorPattern = Regex("""developer console|developer_error|\[28444]|(^|\D)10: """, RegexOption.IGNORE_CASE)

/** Whether Google rejected the request because the OAuth clients do not match this app. */
internal val Throwable.isDeveloperError: Boolean
  get() {
    if (this is ApiException && statusCode == CommonStatusCodes.DEVELOPER_ERROR) return true
    val text = (this as? GetCredentialException)?.errorMessage?.toString() ?: message ?: return false
    return developerErrorPattern.containsMatchIn(text)
  }
