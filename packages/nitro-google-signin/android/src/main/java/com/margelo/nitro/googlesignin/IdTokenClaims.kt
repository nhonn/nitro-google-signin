package com.margelo.nitro.googlesignin

import android.util.Base64
import org.json.JSONException
import org.json.JSONObject

/** The profile and expiry claims of a Google ID token. Read for display and refresh only; backends must verify the token. */
internal data class IdTokenClaims(
  val subject: String,
  val email: String?,
  val name: String?,
  val givenName: String?,
  val familyName: String?,
  val picture: String?,
  val hostedDomain: String?,
  /** When the token expires, in milliseconds since the epoch. */
  val expiresAtMillis: Long,
) {
  /** Whether the token is expired or expires within [millis]. */
  fun expiresWithin(millis: Long): Boolean = expiresAtMillis - System.currentTimeMillis() < millis

  companion object {
    fun parse(idToken: String): IdTokenClaims {
      val payload = idToken.split('.').getOrNull(1) ?: throw malformed()
      val json = try {
        JSONObject(String(Base64.decode(payload, Base64.URL_SAFE or Base64.NO_PADDING or Base64.NO_WRAP)))
      } catch (error: IllegalArgumentException) {
        throw malformed(error)
      } catch (error: JSONException) {
        throw malformed(error)
      }
      val subject = json.optString("sub")
      if (subject.isEmpty()) throw GoogleSignInException.signInFailed("Google returned an ID token without a subject.")
      return IdTokenClaims(
        subject = subject,
        email = json.stringOrNull("email"),
        name = json.stringOrNull("name"),
        givenName = json.stringOrNull("given_name"),
        familyName = json.stringOrNull("family_name"),
        picture = json.stringOrNull("picture"),
        hostedDomain = json.stringOrNull("hd"),
        // `exp` is in seconds. A token without it counts as expired.
        expiresAtMillis = json.optLong("exp", 0L) * 1000L,
      )
    }

    private fun malformed(cause: Throwable? = null): GoogleSignInException =
      GoogleSignInException.signInFailed("Google returned a malformed ID token.", cause)
  }
}
