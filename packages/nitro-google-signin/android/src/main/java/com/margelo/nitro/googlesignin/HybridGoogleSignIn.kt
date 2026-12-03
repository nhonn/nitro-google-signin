package com.margelo.nitro.googlesignin

import android.accounts.Account
import android.content.Context
import androidx.annotation.Keep
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.exceptions.ClearCredentialException
import com.facebook.proguard.annotations.DoNotStrip
import com.google.android.gms.auth.api.identity.ClearTokenRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.auth.api.identity.RevokeAccessRequest
import com.google.android.gms.common.api.Scope
import com.margelo.nitro.core.Promise
import com.margelo.nitro.renderer.AndroidHost
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob

@Keep
@DoNotStrip
class HybridGoogleSignIn : HybridGoogleSignInSpec() {
  companion object : HybridGoogleSignInSpec.Companion {
    // NitroUI runs JavaScript on the main thread. Every operation runs there too, so it owns this state.
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var configuration: ResolvedConfiguration? = null
    private var interactiveCallRunning = false

    /** `getTokens` replaces an ID token that expires sooner than this, so callers always get one that is still valid. */
    private const val ID_TOKEN_REFRESH_MARGIN_MILLIS = 5 * 60 * 1000L

    override fun configure(configuration: GoogleSignInConfiguration?) {
      this.configuration = ResolvedConfiguration.resolve(configuration, AndroidHost.applicationContext)
    }

    override fun checkPlayServices(showResolutionDialog: Boolean?): Promise<Unit> {
      return Promise.async(scope) {
        val activity = if (showResolutionDialog != false) AndroidHost.foregroundActivity else null
        PlayServices.requireAvailable(AndroidHost.applicationContext, activity)
      }
    }

    override fun signIn(): Promise<SignInResult> = signIn(SignInMode.AUTHORIZED_ACCOUNTS)

    override fun createAccount(): Promise<SignInResult> = signIn(SignInMode.ALL_ACCOUNTS)

    override fun presentExplicitSignIn(): Promise<SignInResult> = signIn(SignInMode.BUTTON)

    override fun requestScopes(scopes: Array<String>): Promise<AuthorizationResult> {
      return interactive {
        val configuration = requireConfiguration()
        val context = AndroidHost.applicationContext
        val session = SessionStore.load(context) ?: throw GoogleSignInException.signInRequired()
        val authorization = ScopeAuthorizer.authorize(
          context = context,
          activity = AndroidHost.requireActivity(),
          configuration = configuration,
          scopes = scopes.toList(),
          accountEmail = session.user.email,
          requestOfflineAccess = configuration.requestOfflineAccess,
        )
        // Consent can grant a subset of the requested scopes, so only what Google reports is added.
        val granted = (session.scopes.toList() + authorization.grantedScopes).distinct().toTypedArray()
        SessionStore.save(context, session.copy(scopes = granted))
        AuthorizationResult(
          accessToken = authorization.accessToken.orEmpty(),
          serverAuthCode = if (configuration.requestOfflineAccess) authorization.serverAuthCode else null,
          scopes = granted,
        )
      }
    }

    override fun getCurrentUser(): GoogleSession? {
      return SessionStore.load(AndroidHost.applicationContext)
    }

    override fun getTokens(): Promise<GoogleTokens> {
      return Promise.async(scope) {
        val configuration = requireConfiguration()
        val context = AndroidHost.applicationContext
        val stored = SessionStore.load(context) ?: throw GoogleSignInException.signInRequired()
        val activity = AndroidHost.foregroundActivity
        val session: GoogleSession
        if (IdTokenClaims.parse(stored.idToken).expiresWithin(ID_TOKEN_REFRESH_MARGIN_MILLIS)) {
          val presenter = activity ?: throw GoogleSignInException.foregroundRequired("Refreshing the expired ID token")
          session = exclusive { CredentialSignIn.refreshIdToken(presenter, configuration, stored) }
        } else {
          session = stored
        }
        // Without a foreground Activity, already granted scopes still authorize, e.g. in a background task.
        val authorization = ScopeAuthorizer.authorize(
          context = context,
          activity = activity,
          configuration = configuration,
          scopes = session.scopes.toList(),
          accountEmail = session.user.email,
          requestOfflineAccess = false,
        )
        GoogleTokens(idToken = session.idToken, accessToken = authorization.accessToken.orEmpty())
      }
    }

    override fun clearCachedAccessToken(accessToken: String): Promise<Unit> {
      return Promise.async(scope) {
        val request = ClearTokenRequest.builder().setToken(accessToken).build()
        try {
          Identity.getAuthorizationClient(AndroidHost.applicationContext).clearToken(request).await()
        } catch (error: Exception) {
          throw GoogleSignInException.signInFailed(error.message ?: "Could not clear the cached access token.", error)
        }
      }
    }

    override fun signOut(): Promise<Unit> {
      return Promise.async(scope) {
        clearSignIn(AndroidHost.applicationContext)
      }
    }

    override fun revokeAccess(): Promise<Unit> {
      return Promise.async(scope) {
        val context = AndroidHost.applicationContext
        val session = SessionStore.load(context) ?: throw GoogleSignInException.signInRequired()
        val email = session.user.email
          ?: throw GoogleSignInException("REVOKE_ACCESS_FAILED", "The signed-in account has no email address to revoke.")
        val request = RevokeAccessRequest.builder()
          .setAccount(Account(email, "com.google"))
          .setScopes(session.scopes.map { Scope(it) })
          .build()
        try {
          Identity.getAuthorizationClient(context).revokeAccess(request).await()
        } catch (error: Exception) {
          throw GoogleSignInException("REVOKE_ACCESS_FAILED", error.message ?: "Google could not revoke access.", error)
        }
        clearSignIn(context)
      }
    }

    private fun signIn(mode: SignInMode): Promise<SignInResult> {
      return interactive {
        val configuration = requireConfiguration()
        CredentialSignIn.signIn(AndroidHost.requireActivity(), configuration, mode)
      }
    }

    private fun requireConfiguration(): ResolvedConfiguration {
      return configuration ?: throw GoogleSignInException.notConfigured()
    }

    /** Runs [block] unless another sign-in or consent flow is running, since both would present over the same Activity. */
    private fun <T> interactive(block: suspend () -> T): Promise<T> {
      return Promise.async(scope) { exclusive(block) }
    }

    /** Call on the main thread before suspending, so the check and the flag update cannot interleave with another call. */
    private suspend fun <T> exclusive(block: suspend () -> T): T {
      if (interactiveCallRunning) throw GoogleSignInException.inProgress()
      interactiveCallRunning = true
      try {
        return block()
      } finally {
        interactiveCallRunning = false
      }
    }

    /** Forgets the stored session and Credential Manager's account choice, so auto-select stops picking it. */
    private suspend fun clearSignIn(context: Context) {
      SessionStore.clear(context)
      try {
        CredentialManager.create(context).clearCredentialState(ClearCredentialStateRequest())
      } catch (error: ClearCredentialException) {
        throw GoogleSignInException("SIGN_OUT_FAILED", error.message ?: "Could not clear the credential state.", error)
      }
    }
  }
}
