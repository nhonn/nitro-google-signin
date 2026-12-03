package com.margelo.nitro.googlesignin

import android.content.IntentSender
import androidx.activity.result.ActivityResult
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.fragment.app.FragmentActivity
import com.margelo.nitro.renderer.ActivityAttachment
import com.margelo.nitro.renderer.AndroidHost
import java.util.UUID
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlinx.coroutines.suspendCancellableCoroutine

/**
 * Starts [intentSender] and suspends until it returns a result. Call on the main thread.
 *
 * NitroActivity does not restore saved state, so a result that arrives after the Activity is recreated
 * would be lost. The wait fails when the Activity detaches instead of hanging.
 */
internal suspend fun FragmentActivity.awaitIntentSenderResult(intentSender: IntentSender): ActivityResult {
  return suspendCancellableCoroutine { continuation ->
    val attachment = object : ActivityAttachment {
      lateinit var launcher: ActivityResultLauncher<IntentSenderRequest>

      override fun onActivityAttached(activity: FragmentActivity) = Unit

      override fun onActivityDetached() {
        launcher.unregister()
        if (continuation.isActive) {
          continuation.resumeWithException(
            GoogleSignInException.signInFailed("The Activity closed while Google showed its consent screen. Try again."),
          )
        }
      }
    }
    val key = "com.nitro.googlesignin.${UUID.randomUUID()}"
    val contract = ActivityResultContracts.StartIntentSenderForResult()
    // The registered callback references the attachment, which AndroidHost holds only weakly.
    attachment.launcher = activityResultRegistry.register(key, contract) { result ->
      attachment.launcher.unregister()
      if (continuation.isActive) continuation.resume(result)
    }
    AndroidHost.register(attachment)
    continuation.invokeOnCancellation { attachment.launcher.unregister() }
    attachment.launcher.launch(IntentSenderRequest.Builder(intentSender).build())
  }
}
