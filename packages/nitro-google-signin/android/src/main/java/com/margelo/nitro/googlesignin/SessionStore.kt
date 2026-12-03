package com.margelo.nitro.googlesignin

import android.content.Context
import android.util.Log
import java.security.GeneralSecurityException
import org.json.JSONException
import org.json.JSONObject

/**
 * Keeps the signed-in session across launches. Credential Manager signs users in but remembers no current user.
 *
 * Accessed only on the main thread, where NitroUI runs JavaScript.
 */
internal object SessionStore {
  private const val TAG = "NitroGoogleSignIn"
  private const val PREFERENCES = "com.nitro.googlesignin"
  private const val KEY = "session"
  private var loaded = false
  private var session: GoogleSession? = null

  fun load(context: Context): GoogleSession? {
    if (loaded) return session
    session = read(context)
    loaded = true
    return session
  }

  /** Stores [session] without its server auth code. Keeps it in memory when the Keystore fails. */
  fun save(context: Context, session: GoogleSession) {
    val stored = session.copy(serverAuthCode = null)
    this.session = stored
    loaded = true
    try {
      val encrypted = SessionCipher.encrypt(stored.toJSON().toString())
      preferences(context).edit().putString(KEY, encrypted).apply()
    } catch (error: GeneralSecurityException) {
      Log.w(TAG, "Could not store the Google session; it lasts until the app quits.", error)
    }
  }

  fun clear(context: Context) {
    session = null
    loaded = true
    preferences(context).edit().remove(KEY).apply()
  }

  private fun read(context: Context): GoogleSession? {
    val encrypted = preferences(context).getString(KEY, null) ?: return null
    val json = SessionCipher.decrypt(encrypted)
    if (json == null) {
      Log.w(TAG, "Discarding a stored Google session that can no longer be decrypted.")
      preferences(context).edit().remove(KEY).apply()
      return null
    }
    try {
      return GoogleSession.fromJSON(JSONObject(json))
    } catch (error: JSONException) {
      Log.w(TAG, "Discarding a malformed stored Google session.", error)
      preferences(context).edit().remove(KEY).apply()
      return null
    }
  }

  private fun preferences(context: Context) = context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
}
