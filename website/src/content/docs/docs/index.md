---
title: nitro-google-signin
sidebar:
  label: Overview
description: Google Sign-In for NitroUI apps, with Credential Manager on Android and the Google Sign-In SDK on iOS.
---

Google Sign-In for [NitroUI](https://nitro-ui.com) apps. Android uses Credential Manager and `AuthorizationClient`; iOS uses the [Google Sign-In SDK](https://github.com/google/GoogleSignIn-iOS) 10. The package is a Nitro 1.0 module (`nitro-core`) with Swift and Kotlin implementations.

```sh
bun add nitro-google-signin
```

## What you get

| Capability                       | What it does                                                                                                            |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| One-call sign-in                 | `signInWithGoogle()` restores a returning user and shows Google's account sheet only when there is no saved credential. |
| Every Google flow                | `signIn`, `createAccount`, `presentExplicitSignIn`, `requestScopes`, `signOut` and `revokeAccess`.                      |
| Fresh tokens                     | `getTokens()` returns an ID token valid for at least five more minutes, and a fresh access token.                       |
| Sessions that survive a relaunch | `getCurrentUser()` reads the session stored in the Keychain or Keystore-encrypted storage, synchronously and offline.   |
| Server auth codes                | One-time codes for your backend, from interactive sign-in and `requestScopes`.                                          |
| Typed errors                     | Every native failure carries a `[CODE]` tag that `getGoogleSignInErrorCode` returns as a typed union.                   |

Cancellation is a result, not an error: sign-in methods resolve `success`, `cancelled` or `noSavedCredential`, and reject only on real failures.

## Requirements

- NitroUI 0.3 or newer: iOS 16+, Android API 26+.
- `nitro-ui-renderer` 0.3.0 or newer, the package's peer dependency.
- Google Sign-In SDK for iOS 10.1, resolved by Swift Package Manager. Its `GTMAppAuth` 6.0 and `AppAuth` 3.0 dependencies are held to those minor versions, because `clearCachedAccessToken` reads their token state.
- `androidx.credentials` 1.6, `googleid` 1.2.0 (1.2.1 needs Kotlin 2.4; NitroUI compiles with 2.2), `play-services-auth` 22.0.

## Next steps

1. [Install the package](/docs/getting-started/installation) and override `nitro-core` if your NitroUI release pins another nightly.
2. [Create the OAuth clients](/docs/getting-started/google-cloud) in Google Cloud.
3. Wire the client IDs into [iOS](/docs/getting-started/ios) and [Android](/docs/getting-started/android).
4. Follow the [quick start](/docs/getting-started/quick-start) to sign a user in and send the ID token to your backend.
