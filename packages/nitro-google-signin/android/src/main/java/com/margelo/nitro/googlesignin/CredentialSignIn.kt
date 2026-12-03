package com.margelo.nitro.googlesignin

import android.util.Log
import androidx.credentials.CredentialManager
import androidx.credentials.CredentialOption
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.NoCredentialException
import androidx.fragment.app.FragmentActivity
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException

/** Signs in with Credential Manager, then authorizes scopes and offline access when configured. */
internal object CredentialSignIn {
  private const val TAG = "NitroGoogleSignIn"

  suspend fun signIn(activity: FragmentActivity, configuration: ResolvedConfiguration, mode: SignInMode): SignInResult {
    val credential = try {
      requestCredential(activity, mode.toCredentialOption(configuration))
    } catch (_: GetCredentialCancellationException) {
      Log.i(TAG, "Sign-in was cancelled. If it happens right after picking an account, check the SHA-1 fingerprints of the Android OAuth client.")
      return SignInResult(type = SignInResultType.CANCELLED, session = null)
    } catch (_: NoCredentialException) {
      return SignInResult(type = SignInResultType.NOSAVEDCREDENTIAL, session = null)
    }
    val claims = IdTokenClaims.parse(credential.idToken)
    requireHostedDomain(configuration, claims)
    if (!configuration.needsAuthorization) {
      val session = credential.toGoogleSession(claims, ResolvedConfiguration.DEFAULT_SCOPES)
      SessionStore.save(activity, session)
      return SignInResult(type = SignInResultType.SUCCESS, session = session)
    }
    // Credential Manager returns only an ID token. Scopes and the server auth code come from AuthorizationClient.
    val authorization = ScopeAuthorizer.authorize(
      context = activity,
      activity = activity,
      configuration = configuration,
      scopes = configuration.signInScopes,
      accountEmail = credential.email ?: claims.email,
      requestOfflineAccess = configuration.requestOfflineAccess,
    )
    // Consent can grant a subset of the configured scopes, so only what Google reports is added.
    val scopes = (ResolvedConfiguration.DEFAULT_SCOPES + authorization.grantedScopes).distinct()
    val session = credential.toGoogleSession(claims, scopes)
    SessionStore.save(activity, session)
    val serverAuthCode = if (configuration.requestOfflineAccess) authorization.serverAuthCode else null
    return SignInResult(type = SignInResultType.SUCCESS, session = session.copy(serverAuthCode = serverAuthCode))
  }

  /**
   * Replaces the expiring ID token of [session]. Credential Manager issues ID tokens only through a sign-in, so this runs
   * its auto sign-in for authorized accounts: Google shows a brief "Signing in as" bar, or the account sheet when it
   * cannot pick the account itself.
   */
  suspend fun refreshIdToken(activity: FragmentActivity, configuration: ResolvedConfiguration, session: GoogleSession): GoogleSession {
    val credential = try {
      requestCredential(activity, SignInMode.TOKEN_REFRESH.toCredentialOption(configuration))
    } catch (_: GetCredentialCancellationException) {
      throw GoogleSignInException.tokenRefreshCancelled()
    } catch (_: NoCredentialException) {
      // No account authorizes this app anymore, e.g. after the user removed it in their Google account settings.
      throw GoogleSignInException.signInRequired()
    }
    val claims = IdTokenClaims.parse(credential.idToken)
    requireHostedDomain(configuration, claims)
    val refreshed = credential.toGoogleSession(claims, session.scopes.toList())
    if (refreshed.user.id != session.user.id) {
      throw GoogleSignInException.signInFailed("The user picked another account. Call signIn() to switch accounts.")
    }
    SessionStore.save(activity, refreshed)
    return refreshed
  }

  /**
   * Runs Credential Manager for a Google ID token. Throws cancellation and missing-credential exceptions unchanged,
   * since each flow treats them differently, and classifies every other failure.
   */
  private suspend fun requestCredential(activity: FragmentActivity, option: CredentialOption): GoogleIdTokenCredential {
    val request = GetCredentialRequest.Builder().addCredentialOption(option).build()
    val response: GetCredentialResponse
    try {
      response = CredentialManager.create(activity).getCredential(activity, request)
    } catch (error: GetCredentialCancellationException) {
      // Credential Manager also reports an OAuth client without this app's SHA-1 fingerprint as a cancellation.
      if (error.isDeveloperError) throw error.toGoogleSignInException()
      throw error
    } catch (error: NoCredentialException) {
      throw error
    } catch (error: GetCredentialException) {
      throw error.toGoogleSignInException()
    }
    return readGoogleCredential(response)
  }

  private fun requireHostedDomain(configuration: ResolvedConfiguration, claims: IdTokenClaims) {
    val requiredDomain = configuration.hostedDomain ?: return
    if (!requiredDomain.equals(claims.hostedDomain, ignoreCase = true)) {
      throw GoogleSignInException.signInFailed("The account is not part of the $requiredDomain Google Workspace domain.")
    }
  }

  private fun readGoogleCredential(response: GetCredentialResponse): GoogleIdTokenCredential {
    val credential = response.credential
    if (credential !is CustomCredential || credential.type != GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
      throw GoogleSignInException.signInFailed("Credential Manager returned an unexpected ${credential.type} credential.")
    }
    try {
      return GoogleIdTokenCredential.createFrom(credential.data)
    } catch (error: GoogleIdTokenParsingException) {
      throw GoogleSignInException.signInFailed("Credential Manager returned an unreadable Google ID token.", error)
    }
  }
}
