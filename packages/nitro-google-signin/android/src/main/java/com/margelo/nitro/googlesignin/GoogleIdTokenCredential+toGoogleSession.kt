package com.margelo.nitro.googlesignin

import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential

/** Converts a Credential Manager result to the session returned to JavaScript. */
internal fun GoogleIdTokenCredential.toGoogleSession(claims: IdTokenClaims, scopes: List<String>): GoogleSession {
  val user = GoogleUser(
    id = uniqueId ?: claims.subject,
    email = email ?: claims.email,
    name = displayName ?: claims.name,
    givenName = givenName ?: claims.givenName,
    familyName = familyName ?: claims.familyName,
    photo = profilePictureUri?.toString() ?: claims.picture,
  )
  return GoogleSession(
    user = user,
    scopes = scopes.toTypedArray(),
    idToken = idToken,
    serverAuthCode = null,
  )
}
