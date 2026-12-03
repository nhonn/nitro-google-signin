package com.margelo.nitro.googlesignin

import com.google.android.gms.tasks.Task
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlinx.coroutines.suspendCancellableCoroutine

/** Suspends until the Google Play services task completes. Its listeners run on the main thread. */
internal suspend fun <T> Task<T>.await(): T {
  return suspendCancellableCoroutine { continuation ->
    addOnSuccessListener { result ->
      if (continuation.isActive) continuation.resume(result)
    }
    addOnFailureListener { error ->
      if (continuation.isActive) continuation.resumeWithException(error)
    }
    addOnCanceledListener {
      if (continuation.isActive) continuation.resumeWithException(IllegalStateException("The Google Play services task was canceled."))
    }
  }
}
