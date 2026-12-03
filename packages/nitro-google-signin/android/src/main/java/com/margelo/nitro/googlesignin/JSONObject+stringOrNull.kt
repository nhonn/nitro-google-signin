package com.margelo.nitro.googlesignin

import org.json.JSONObject

/** The non-empty string at [key], or `null` when it is absent, `null` or empty. */
internal fun JSONObject.stringOrNull(key: String): String? {
  if (!has(key) || isNull(key)) return null
  return optString(key).takeIf { it.isNotEmpty() }
}
