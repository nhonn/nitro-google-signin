# nitro-google-signin

Google Sign-In for [NitroUI](https://nitro-ui.com) apps. Android uses Credential Manager and `AuthorizationClient`; iOS uses the [Google Sign-In SDK](https://github.com/google/GoogleSignIn-iOS) 10. Built on Nitro 1.0 (`nitro-core`) with Swift and Kotlin implementations.

## Install

```sh
bun add nitro-google-signin
bun run nitro-ui prepare
```

The NitroUI CLI finds the package through its `nitro.json`, generates its bindings with the app's Nitrogen, links its Swift package into the iOS build and its Kotlin sources and Gradle dependencies into the Android runtime library.

The package depends on `nitro-core` `1.0.0-alpha.nightly.137.gd4793c40b8b8` exactly, the same nightly NitroUI 0.3.0 through 0.6.1 pin, so apps on those releases need no `overrides`. Remove the `nitro-core` and `nitrogen` overrides if you added them for `nitro-google-signin` 0.1.0 or 0.1.1.

The NitroUI CLI requires every module to resolve the same `nitro-core` as the SDK. If your NitroUI release pins another nightly, override both packages in your app's `package.json`:

```json
"overrides": {
  "nitro-core": "<the nightly your NitroUI release pins>",
  "nitrogen": "<the nightly your NitroUI release pins>"
}
```

## Set up Google Cloud

In the [Google Cloud console](https://console.cloud.google.com/apis/credentials), create OAuth client IDs in one project:

| Client          | Used for                                                                                                                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Web application | The ID token audience; your backend exchanges server auth codes with it. `GIDServerClientID` on iOS, `default_web_client_id` on Android. |
| Android         | Package name plus the SHA-1 of every signing key: debug, upload, and the Play App Signing key. Not passed to the library.                |
| iOS             | Bundle identifier. `GIDClientID` on iOS.                                                                                                 |

The client IDs live in each platform's native config, the same keys Google's own SDKs read. Keep them out of git in a `.env` file at the project root, which the native builds read — no quotes, no spaces around `=`:

```sh
# Web application client: the ID token audience on both platforms.
GOOGLE_WEB_CLIENT_ID=123456789-web.apps.googleusercontent.com
# iOS client and its reversed form, the URL scheme Google returns to.
GOOGLE_IOS_CLIENT_ID=123456789-ios.apps.googleusercontent.com
GOOGLE_IOS_URL_SCHEME=com.googleusercontent.apps.123456789-ios
```

The values are compiled into the app, so rebuild it after changing `.env`. Pass `webClientId` or `iosClientId` to `configure` only to override the native config, for example per environment.

### iOS

The `Info.plist` keys read the `.env` values as build settings. Without the URL scheme, sign-in rejects with `DEVELOPER_ERROR` instead of crashing.

```xml
<key>GIDClientID</key>
<string>$(GOOGLE_IOS_CLIENT_ID)</string>
<key>GIDServerClientID</key>
<string>$(GOOGLE_WEB_CLIENT_ID)</string>
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>$(GOOGLE_IOS_URL_SCHEME)</string>
    </array>
  </dict>
</array>
```

Define the settings through an xcconfig that includes the root `.env` — `KEY=value` lines are valid xcconfig settings — and set it as the base configuration of the app target:

```
// ios/GoogleSignIn.xcconfig
#include? "../.env"
```

Without `GIDClientID`, the iOS client ID falls back to `CLIENT_ID` in a bundled Firebase `GoogleService-Info.plist`. The SDK uses `ASWebAuthenticationSession`, so the app delegate needs no URL handling.

### Android

No manifest changes are needed. The Web client ID comes from the `default_web_client_id` string resource, which the app module's `build.gradle.kts` generates from `.env`:

```kotlin
val env: Map<String, String> = rootProject.file("../.env").let { file ->
  if (!file.isFile) return@let emptyMap()
  file.readLines()
    .map { it.trim() }
    .filter { it.isNotEmpty() && !it.startsWith("#") && it.contains('=') }
    .associate { it.substringBefore('=').trim() to it.substringAfter('=').trim() }
}

android {
  defaultConfig {
    resValue("string", "default_web_client_id", env["GOOGLE_WEB_CLIENT_ID"] ?: "")
  }
}
```

The Google Services Gradle plugin generates the same resource from `google-services.json`; use one or the other.

The package ships the Credential Manager keep rules for minified release builds.

## Quick start

Two helpers cover the common "sign in, send the token to your backend" flow:

```ts
import { getIdToken, GoogleSignIn, signInWithGoogle } from 'nitro-google-signin'

// Once at startup. Client IDs come from Info.plist and the default_web_client_id resource.
GoogleSignIn.configure()

// From your sign-in button.
const session = await signInWithGoogle() // undefined when the user cancels
if (session !== undefined) await sendToBackend(session.idToken)

// Later, for each authenticated request: a token valid for at least five more minutes.
const idToken = await getIdToken() // undefined when signed out
```

| Helper               | Result                                                                                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `signInWithGoogle()` | One-call sign-in: restores a returning user with `signIn()`, shows `presentExplicitSignIn()` only when there is no saved credential. Resolves the `GoogleSession`, or `undefined` when the user cancels. |
| `getIdToken()`       | `getTokens().idToken`, or `undefined` when no user is signed in. Other failures reject.                                                                                                                  |

### Sign-in button

The package ships no UI. The example app has a "Sign in with Google" button styled to [Google's branding guidelines](https://developers.google.com/identity/branding-guidelines), built from NitroUI views on top of `signInWithGoogle`. Copy [`GoogleSignInButton.tsx`](https://github.com/nhonn/nitro-google-signin/blob/master/example/src/GoogleSignInButton.tsx) and [`assets/google-logo.svg`](https://github.com/nhonn/nitro-google-signin/blob/master/example/src/assets/google-logo.svg) into your app:

```tsx
<GoogleSignInButton
  theme="dark" // light, dark or neutral
  text="continue" // signIn, signUp or continue
  shape="pill" // pill or rectangular
  onSignIn={(session) => sendToBackend(session.idToken)}
  onCancel={() => {}}
  onError={(error) => showError(getGoogleSignInErrorCode(error))}
/>
```

It ignores taps while sign-in runs, so a double tap never rejects with `IN_PROGRESS`.

## Usage

The full API, for flows the helpers do not cover:

```ts
import { getGoogleSignInErrorCode, GoogleSignIn, isSignInSuccess } from 'nitro-google-signin'

// Client IDs come from Info.plist and the default_web_client_id resource.
GoogleSignIn.configure({ requestOfflineAccess: true })

// At launch: the stored user, available synchronously on both platforms.
const user = GoogleSignIn.getCurrentUser()

// From a "Sign in with Google" button.
const result = await GoogleSignIn.presentExplicitSignIn()
if (isSignInSuccess(result)) {
  await sendToBackend(result.session.idToken, result.session.serverAuthCode)
} else if (result.type === 'cancelled') {
  // The user closed the sheet.
}

try {
  const { accessToken } = await GoogleSignIn.requestScopes([
    'https://www.googleapis.com/auth/drive.readonly',
  ])
} catch (error) {
  if (getGoogleSignInErrorCode(error) === 'SIGN_IN_CANCELLED') {
    // The user declined consent.
  }
}
```

## API

All methods are static on `GoogleSignIn`. Call `configure` first.

| Method                                     | Result                                                                                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configure(configuration?)`                | Sets the request options and, optionally, client IDs that override the native config. Throws `NOT_CONFIGURED` when a client ID is empty or missing everywhere.         |
| `signIn()`                                 | Returning user. Android: accounts that already authorized the app (`enableAutoSelect` skips the sheet for one account). iOS: restores the previous sign-in without UI. |
| `createAccount()`                          | Any Google account on the device.                                                                                                                                      |
| `presentExplicitSignIn()`                  | The flow behind a "Sign in with Google" button.                                                                                                                        |
| `requestScopes(scopes)`                    | Incremental consent. Returns an access token, the granted scopes and, with `requestOfflineAccess`, a server auth code.                                                 |
| `getCurrentUser()`                         | The signed-in `GoogleSession`, or `undefined`. Synchronous; reads the session stored on the device, so it works right after launch.                                    |
| `getTokens()`                              | An ID token valid for at least five more minutes and a fresh access token. See [ID tokens on Android](#platform-differences).                                          |
| `clearCachedAccessToken(token)`            | Discards an access token that Google rejected. Resolves when there is nothing to discard.                                                                              |
| `signOut()`                                | Signs out; the grant stays.                                                                                                                                            |
| `revokeAccess()`                           | Revokes the grant and signs out.                                                                                                                                       |
| `checkPlayServices(showResolutionDialog?)` | Android: rejects with `PLAY_SERVICES_NOT_AVAILABLE`, showing Google's fix-up dialog by default. iOS: resolves.                                                         |

Sign-in methods resolve a `SignInResult` whose `type` is `success`, `cancelled` or `noSavedCredential`; only real failures reject. Sign-in methods and `requestScopes` run one at a time: a call made while another is running rejects with `IN_PROGRESS`.

### Errors

Nitro carries only an error's message across the bridge, so every native failure starts with a `[CODE]` tag. `getGoogleSignInErrorCode(error)` returns it:

| Code                          | Meaning                                                                                            |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `NOT_CONFIGURED`              | `configure` was not called, or a client ID is missing.                                             |
| `NO_PRESENTER`                | No foreground Activity or view controller can show sign-in or consent UI.                          |
| `IN_PROGRESS`                 | Another sign-in, `requestScopes` call, or Android ID token refresh is still running.               |
| `SIGN_IN_REQUIRED`            | No signed-in user.                                                                                 |
| `SIGN_IN_CANCELLED`           | The user declined a consent screen, or dismissed the account sheet of an Android ID token refresh. |
| `SIGN_IN_FAILED`              | Google could not complete the request.                                                             |
| `DEVELOPER_ERROR`             | OAuth misconfiguration: missing SHA-1, wrong client type, or missing iOS URL scheme.               |
| `PLAY_SERVICES_NOT_AVAILABLE` | Android: Play services missing or outdated.                                                        |
| `SIGN_OUT_FAILED`             | Android: Credential Manager state could not be cleared.                                            |
| `REVOKE_ACCESS_FAILED`        | Google could not revoke the grant.                                                                 |

## Platform differences

- **Stored session**: both platforms keep the signed-in session on the device, in the Keychain on iOS and in Keystore-encrypted storage on Android, so `getCurrentUser()` returns it right after launch, offline too. On iOS the first call that needs Google's tokens restores the SDK's own session without UI.
- **ID tokens on Android**: Credential Manager is the only current Android API that issues Google ID tokens, and only through a sign-in; Android apps never get a refresh token. When the stored ID token expires within five minutes, `getTokens()` runs Credential Manager's auto sign-in for the signed-in account: Google shows a brief "Signing in as" bar, or the account sheet when it cannot pick the account itself. This needs the app in the foreground. iOS refreshes both tokens silently with its refresh token.
- **Server auth codes** are one-time. They are returned only by interactive sign-in and `requestScopes`, and never by `getCurrentUser()`.
- **Hosted domain** filters the account picker on Android and is passed to Google on iOS. Always verify the `hd` claim on your backend.

## Requirements

- NitroUI 0.3 or newer: iOS 16+, Android API 26+.
- Google Sign-In SDK for iOS 10.1, resolved by Swift Package Manager. Its `GTMAppAuth` 6.0 and `AppAuth` 3.0 dependencies are held to those minor versions, because `clearCachedAccessToken` reads their token state.
- `androidx.credentials` 1.6, `googleid` 1.2.0 (1.2.1 needs Kotlin 2.4; NitroUI compiles with 2.2), `play-services-auth` 22.0.

## Contributing

See [CONTRIBUTING.md](https://github.com/nhonn/nitro-google-signin/blob/master/CONTRIBUTING.md). Release notes are in [CHANGELOG.md](CHANGELOG.md).

## License

MIT
