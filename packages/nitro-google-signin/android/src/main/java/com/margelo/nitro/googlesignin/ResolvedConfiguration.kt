package com.margelo.nitro.googlesignin

import android.content.Context
import java.security.MessageDigest
import java.util.UUID

/** The OAuth client and request options of the last `GoogleSignIn.configure` call. */
internal data class ResolvedConfiguration(
  val serverClientId: String,
  val hostedDomain: String?,
  val nonce: String?,
  val scopes: List<String>,
  val requestOfflineAccess: Boolean,
  val enableAutoSelect: Boolean,
) {
  /** The configured scopes plus the basic profile scopes that every sign-in grants. */
  val signInScopes: List<String>
    get() = (DEFAULT_SCOPES + scopes).distinct()

  /** Whether a sign-in also needs an authorization request: Credential Manager returns only an ID token. */
  val needsAuthorization: Boolean
    get() = requestOfflineAccess || scopes.isNotEmpty()

  /** The configured nonce, or a new random one for each request. */
  fun makeNonce(): String {
    if (!nonce.isNullOrEmpty()) return nonce
    val random = UUID.randomUUID().toString().toByteArray()
    val digest = MessageDigest.getInstance("SHA-256").digest(random)
    return digest.joinToString("") { "%02x".format(it) }
  }

  companion object {
    val DEFAULT_SCOPES = listOf("openid", "email", "profile")

    /**
     * A Web client ID left out falls back to the app's `default_web_client_id` string resource.
     * An empty one is a mistake, not a request for the fallback, so it throws.
     */
    fun resolve(configuration: GoogleSignInConfiguration?, context: Context): ResolvedConfiguration {
      val webClientId = configuration?.webClientId
      if (webClientId != null && webClientId.isBlank()) throw GoogleSignInException.notConfigured("webClientId is empty.")
      val serverClientId = webClientId ?: readDefaultWebClientId(context)
      return ResolvedConfiguration(
        serverClientId = serverClientId,
        hostedDomain = configuration?.hostedDomain?.takeIf { it.isNotBlank() },
        nonce = configuration?.nonce,
        scopes = configuration?.scopes?.filter { it.isNotBlank() } ?: emptyList(),
        requestOfflineAccess = configuration?.requestOfflineAccess == true,
        enableAutoSelect = configuration?.enableAutoSelect == true,
      )
    }

    /**
     * Reads the `default_web_client_id` string resource, which the Google Services Gradle plugin generates from
     * `google-services.json`. Apps without the plugin can declare it in `res/values` themselves.
     */
    private fun readDefaultWebClientId(context: Context): String {
      // The resource comes from the app's build, so it has no compile-time ID here.
      @Suppress("DiscouragedApi")
      val id = context.resources.getIdentifier("default_web_client_id", "string", context.packageName)
      val value = if (id == 0) "" else context.getString(id)
      if (value.isBlank()) {
        throw GoogleSignInException.notConfigured(
          "Pass webClientId, or add a default_web_client_id string resource; the Google Services Gradle plugin " +
            "generates it from google-services.json.",
        )
      }
      return value
    }
  }
}
