# Changelog

All notable changes to `nitro-google-signin` are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Until 1.0, minor versions may contain breaking changes.

## [Unreleased]

### Changed

- The example app now uses NitroUI 0.7.0. The `nitro-ui-renderer` peer range `>=0.3.0` already covers it, and NitroUI 0.7.0 still pins `nitro-core` `1.0.0-alpha.nightly.137.gd4793c40b8b8`, so no API or native changes.

## [0.1.3-beta.1] - 2026-12-18

First release published by the tag-triggered release workflow, with npm provenance. No API or native changes.

## [0.1.2] - 2026-12-16

Matches the `nitro-core` version NitroUI pins. No API changes.

### Changed

- Example app on NitroUI 0.6.1. Its Android activity now uses `adjustResize`, the keyboard mode NitroUI 0.5.0 adopted for new apps.
- Depends on `nitro-core` `1.0.0-alpha.nightly.137.gd4793c40b8b8`, the nightly NitroUI 0.3.0 through 0.6.1 pin. Apps on those releases no longer need the `nitro-core` and `nitrogen` overrides and should remove them.

## [0.1.1] - 2026-12-07

Tested with NitroUI 0.4.0. No API or native changes.

### Changed

- Docs: NitroUI 0.4.0, like 0.3.0, pins `nitro-core` `.137`, so apps on it still need the `nitro-core` and `nitrogen` overrides.
- Example app on NitroUI 0.4.0, with 120 Hz rendering on ProMotion iPhones.

## [0.1.0] - 2026-12-03

First release. Depends on `nitro-core` `1.0.0-alpha.nightly.138.g43e09c161101`; apps whose NitroUI release pins another nightly must override `nitro-core` and `nitrogen`.

### Added

- `GoogleSignIn` Nitro module for NitroUI apps, with Swift and Kotlin implementations.
- Android sign-in through Credential Manager, with scopes and server auth codes from `AuthorizationClient`.
- iOS sign-in through the Google Sign-In SDK 10.1.
- `configure`, `signIn`, `createAccount`, `presentExplicitSignIn`, `requestScopes`, `getCurrentUser`, `getTokens`, `clearCachedAccessToken`, `signOut`, `revokeAccess` and `checkPlayServices`.
- Optional `configure` options and client IDs. Left out, they come from the native config: `GIDClientID` and `GIDServerClientID` in the iOS `Info.plist` (`CLIENT_ID` in `GoogleService-Info.plist` as a fallback for the iOS client), and the Android `default_web_client_id` string resource. An empty client ID throws `NOT_CONFIGURED`.
- `SignInResult` that resolves `success`, `cancelled` or `noSavedCredential`, and the `isSignInSuccess` type guard.
- `[CODE]`-tagged errors with `getGoogleSignInErrorCode` and the `googleSignInErrorCodes` list.
- `IN_PROGRESS` rejection when a sign-in, `requestScopes` call or Android ID token refresh starts while another is running.
- `signInWithGoogle()`: one-call sign-in that restores a returning user and falls back to the explicit flow.
- `getIdToken()`: the signed-in user's ID token, or `undefined` when signed out.
- Sessions that survive a relaunch: `getCurrentUser` returns the signed-in user right after launch, from Keystore-encrypted storage on Android and the Keychain on iOS. On iOS, `getTokens`, `requestScopes` and `revokeAccess` restore the SDK's session first.
- `getTokens` on Android replaces an ID token that expires within five minutes through Credential Manager's auto sign-in, so it never returns an expired token.
- Consumer ProGuard rules for minified Android release builds.
- Missing iOS URL scheme reported as `DEVELOPER_ERROR` instead of an Objective-C exception.

[Unreleased]: https://github.com/nhonn/nitro-google-signin/compare/v0.1.3-beta.1...HEAD
[0.1.3-beta.1]: https://github.com/nhonn/nitro-google-signin/compare/v0.1.2...v0.1.3-beta.1
[0.1.2]: https://github.com/nhonn/nitro-google-signin/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/nhonn/nitro-google-signin/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/nhonn/nitro-google-signin/releases/tag/v0.1.0
