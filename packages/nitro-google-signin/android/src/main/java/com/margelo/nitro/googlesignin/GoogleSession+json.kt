package com.margelo.nitro.googlesignin

import org.json.JSONArray
import org.json.JSONObject

/** Serializes the session for [SessionStore]. The one-time server auth code is never stored. */
internal fun GoogleSession.toJSON(): JSONObject {
  val profile = JSONObject()
    .put("id", user.id)
    .putOpt("email", user.email)
    .putOpt("name", user.name)
    .putOpt("givenName", user.givenName)
    .putOpt("familyName", user.familyName)
    .putOpt("photo", user.photo)
  return JSONObject()
    .put("user", profile)
    .put("scopes", JSONArray(scopes.toList()))
    .put("idToken", idToken)
}

/** Reads a session written by [toJSON]. */
internal fun GoogleSession.Companion.fromJSON(json: JSONObject): GoogleSession {
  val user = json.getJSONObject("user")
  val scopes = json.getJSONArray("scopes")
  return GoogleSession(
    user = GoogleUser(
      id = user.getString("id"),
      email = user.stringOrNull("email"),
      name = user.stringOrNull("name"),
      givenName = user.stringOrNull("givenName"),
      familyName = user.stringOrNull("familyName"),
      photo = user.stringOrNull("photo"),
    ),
    scopes = Array(scopes.length()) { scopes.getString(it) },
    idToken = json.getString("idToken"),
    serverAuthCode = null,
  )
}
