package com.margelo.nitro.googlesignin

import android.app.Activity
import android.content.Context
import com.google.android.gms.common.ConnectionResult
import com.google.android.gms.common.GoogleApiAvailability

/** Checks that Google Play services can serve Credential Manager and AuthorizationClient. */
internal object PlayServices {
  private const val RESOLUTION_REQUEST_CODE = 0x4753

  /** Throws `PLAY_SERVICES_NOT_AVAILABLE` unless Play services are ready, first showing Google's fix-up dialog on [activity]. */
  fun requireAvailable(context: Context, activity: Activity?) {
    val availability = GoogleApiAvailability.getInstance()
    val status = availability.isGooglePlayServicesAvailable(context)
    if (status == ConnectionResult.SUCCESS) return
    if (activity != null && availability.isUserResolvableError(status)) {
      availability.getErrorDialog(activity, status, RESOLUTION_REQUEST_CODE)?.show()
    }
    throw GoogleSignInException(
      "PLAY_SERVICES_NOT_AVAILABLE",
      "Google Play services are unavailable: ${availability.getErrorString(status)} (status $status).",
    )
  }
}
