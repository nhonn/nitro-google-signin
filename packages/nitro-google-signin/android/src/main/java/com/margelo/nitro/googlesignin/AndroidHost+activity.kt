package com.margelo.nitro.googlesignin

import android.content.Context
import androidx.fragment.app.FragmentActivity
import com.margelo.nitro.renderer.AndroidHost

/** The application context. NitroUI attaches the host before it runs JavaScript. */
internal val AndroidHost.applicationContext: Context
  get() = context.applicationContext

/** The NitroUI Activity, or `null` while it is detached, for example in the background. */
internal val AndroidHost.foregroundActivity: FragmentActivity?
  get() = try {
    activity
  } catch (_: IllegalStateException) {
    null
  }

/** The NitroUI Activity that presents sign-in and consent UI. */
internal fun AndroidHost.requireActivity(): FragmentActivity {
  return foregroundActivity ?: throw GoogleSignInException.noPresenter()
}
