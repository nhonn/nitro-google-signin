package com.margelo.nitro.googlesignin

import android.accounts.Account
import android.app.Activity
import android.content.Context
import androidx.fragment.app.FragmentActivity
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.Scope
import com.google.android.gms.auth.api.identity.AuthorizationResult as GmsAuthorizationResult

/**
 * Requests OAuth scopes with `AuthorizationClient`, which issues the access tokens and server auth codes
 * that a Credential Manager sign-in does not.
 */
internal object ScopeAuthorizer {
  /**
   * Authorizes [scopes] for the account with [accountEmail], with a server auth code when [requestOfflineAccess] is set.
   * Showing consent needs [activity]; without one, scopes the user already granted still authorize silently.
   */
  suspend fun authorize(
    context: Context,
    activity: FragmentActivity?,
    configuration: ResolvedConfiguration,
    scopes: List<String>,
    accountEmail: String?,
    requestOfflineAccess: Boolean,
  ): GmsAuthorizationResult {
    val builder = AuthorizationRequest.Builder()
    val requestedScopes = scopes.ifEmpty { ResolvedConfiguration.DEFAULT_SCOPES }
    builder.setRequestedScopes(requestedScopes.map { Scope(it) })
    // Without an account, Google may return an empty result instead of asking for consent.
    if (accountEmail != null) builder.setAccount(Account(accountEmail, "com.google"))
    if (configuration.hostedDomain != null) builder.filterByHostedDomain(configuration.hostedDomain)
    if (requestOfflineAccess) builder.requestOfflineAccess(configuration.serverClientId)
    val client = Identity.getAuthorizationClient(activity ?: context)
    val initial = try {
      client.authorize(builder.build()).await()
    } catch (error: Exception) {
      throw error.toAuthorizationException()
    }
    val result = if (initial.hasResolution()) resolve(activity, initial) else initial
    if (result.accessToken.isNullOrEmpty()) {
      throw GoogleSignInException.signInFailed(
        "Google returned no access token. Add the requested scopes to the OAuth consent screen and try again.",
      )
    }
    return result
  }

  /** Shows Google's consent screen and reads the authorization it returns. */
  private suspend fun resolve(activity: FragmentActivity?, pending: GmsAuthorizationResult): GmsAuthorizationResult {
    if (activity == null) throw GoogleSignInException.foregroundRequired("Google's consent screen")
    val intent = pending.pendingIntent ?: throw GoogleSignInException.signInFailed("Google asked for consent without a consent screen.")
    val outcome = activity.awaitIntentSenderResult(intent.intentSender)
    val data = outcome.data
    if (data == null) {
      if (outcome.resultCode == Activity.RESULT_CANCELED) throw GoogleSignInException.consentCancelled()
      throw GoogleSignInException.signInFailed("Google's consent screen returned result code ${outcome.resultCode}.")
    }
    try {
      return Identity.getAuthorizationClient(activity).getAuthorizationResultFromIntent(data)
    } catch (error: Exception) {
      throw error.toAuthorizationException()
    }
  }
}
