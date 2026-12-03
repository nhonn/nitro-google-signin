package com.margelo.nitro.googlesignin

import androidx.credentials.CredentialOption
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption

/** Which Google accounts a Credential Manager sign-in offers. */
internal enum class SignInMode {
  /** Accounts that already authorized this app, in Credential Manager's bottom sheet. */
  AUTHORIZED_ACCOUNTS,

  /** Every Google account on the device, in Credential Manager's bottom sheet. */
  ALL_ACCOUNTS,

  /** Google's "Sign in with Google" button dialog, which can also add an account. */
  BUTTON,

  /** Authorized accounts with auto-select always on, to replace the expiring ID token of the signed-in user. */
  TOKEN_REFRESH;

  fun toCredentialOption(configuration: ResolvedConfiguration): CredentialOption {
    if (this == BUTTON) {
      val builder = GetSignInWithGoogleOption.Builder(configuration.serverClientId)
      builder.setNonce(configuration.makeNonce())
      if (configuration.hostedDomain != null) builder.setHostedDomainFilter(configuration.hostedDomain)
      return builder.build()
    }
    val builder = GetGoogleIdOption.Builder()
    builder.setFilterByAuthorizedAccounts(this == AUTHORIZED_ACCOUNTS || this == TOKEN_REFRESH)
    builder.setAutoSelectEnabled(this == TOKEN_REFRESH || (this == AUTHORIZED_ACCOUNTS && configuration.enableAutoSelect))
    builder.setNonce(configuration.makeNonce())
    if (configuration.hostedDomain != null) builder.setHostedDomainFilter(configuration.hostedDomain)
    return builder.build()
  }
}
