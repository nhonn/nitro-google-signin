package com.margelo.nitro.googlesignin

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.GeneralSecurityException
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** Encrypts the stored session with an AES-GCM key that never leaves the Android Keystore. */
internal object SessionCipher {
  private const val KEYSTORE = "AndroidKeyStore"
  private const val ALIAS = "com.nitro.googlesignin.session"
  private const val TRANSFORMATION = "AES/GCM/NoPadding"
  private const val TAG_LENGTH_BITS = 128

  /** Returns `iv:ciphertext`, both Base64. */
  fun encrypt(plainText: String): String {
    val cipher = Cipher.getInstance(TRANSFORMATION)
    cipher.init(Cipher.ENCRYPT_MODE, secretKey())
    val sealed = cipher.doFinal(plainText.toByteArray(Charsets.UTF_8))
    val iv = Base64.encodeToString(cipher.iv, Base64.NO_WRAP)
    val body = Base64.encodeToString(sealed, Base64.NO_WRAP)
    return "$iv:$body"
  }

  /** Returns the plain text, or `null` when the data or the key are no longer valid, e.g. after a backup restore. */
  fun decrypt(encoded: String): String? {
    val parts = encoded.split(':')
    if (parts.size != 2) return null
    try {
      val iv = Base64.decode(parts[0], Base64.NO_WRAP)
      val sealed = Base64.decode(parts[1], Base64.NO_WRAP)
      val cipher = Cipher.getInstance(TRANSFORMATION)
      cipher.init(Cipher.DECRYPT_MODE, secretKey(), GCMParameterSpec(TAG_LENGTH_BITS, iv))
      return String(cipher.doFinal(sealed), Charsets.UTF_8)
    } catch (_: GeneralSecurityException) {
      return null
    } catch (_: IllegalArgumentException) {
      return null
    }
  }

  private fun secretKey(): SecretKey {
    val keyStore = KeyStore.getInstance(KEYSTORE)
    keyStore.load(null)
    val existing = keyStore.getKey(ALIAS, null)
    if (existing is SecretKey) return existing
    val purposes = KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
    val spec = KeyGenParameterSpec.Builder(ALIAS, purposes)
      .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
      .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
      .setKeySize(256)
      .build()
    val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE)
    generator.init(spec)
    return generator.generateKey()
  }
}
