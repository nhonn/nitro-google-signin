# nitro-google-signin: Google Sign-In for NitroUI (iOS and Android)

[![CI](https://github.com/nhonn/nitro-google-signin/actions/workflows/ci.yml/badge.svg)](https://github.com/nhonn/nitro-google-signin/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/nitro-google-signin)](https://www.npmjs.com/package/nitro-google-signin)
[![npm downloads](https://img.shields.io/npm/dm/nitro-google-signin)](https://www.npmjs.com/package/nitro-google-signin)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**nitro-google-signin** adds "Sign in with Google" to [NitroUI](https://nitro-ui.com) apps on iOS and Android. It uses Android's Credential Manager and Google's Sign-In SDK for iOS, and exposes one typed TypeScript API. It is a Nitro 1.0 module with Swift and Kotlin implementations.

```sh
bun add nitro-google-signin
```

```ts
import { getIdToken, GoogleSignIn, signInWithGoogle } from 'nitro-google-signin'

GoogleSignIn.configure() // client IDs come from Info.plist and default_web_client_id
const session = await signInWithGoogle() // undefined when the user cancels
if (session !== undefined) await sendToBackend(session.idToken)
```

Requires `nitro-ui-renderer` 0.3.0 or later. Setup and API: [documentation site](https://nitro-google-signin.otterspark.xyz) or the [package README](packages/nitro-google-signin/README.md).

## Features

- **One-call sign-in**: `signInWithGoogle()` restores a returning user and shows Google's account sheet only when there is no saved credential.
- **Every Google flow**: `signIn`, `createAccount`, `presentExplicitSignIn`, `requestScopes` (incremental OAuth consent), `signOut` and `revokeAccess`.
- **Tokens for your backend**: OpenID Connect ID tokens valid for at least five more minutes, fresh access tokens, and one-time server auth codes.
- **Sessions that survive a relaunch**: `getCurrentUser()` reads the session from the Keychain or Keystore-encrypted storage, synchronously and offline.
- **Typed errors**: `getGoogleSignInErrorCode` turns native failures into a typed union such as `DEVELOPER_ERROR` or `PLAY_SERVICES_NOT_AVAILABLE`.

## FAQ

**How do I add Google Sign-In to a NitroUI app?**
Run `bun add nitro-google-signin` and `bun run nitro-ui prepare`, create the Web, iOS and Android OAuth clients in Google Cloud, then call `GoogleSignIn.configure()` and `signInWithGoogle()`. The [quick start](https://nitro-google-signin.otterspark.xyz/docs/getting-started/quick-start) has the details.

**Which native APIs does it use?**
Android uses Jetpack Credential Manager (`androidx.credentials`, `googleid`) and `AuthorizationClient`. iOS uses the [Google Sign-In SDK for iOS](https://github.com/google/GoogleSignIn-iOS) 10, installed with Swift Package Manager.

**Does it need `google-services.json` or `GoogleService-Info.plist`?**
No. Client IDs go in `Info.plist` and the `default_web_client_id` string resource, which NitroUI can fill from a `.env` file.

**Does it ship a "Sign in with Google" button?**
The package ships no UI. The example app has a button that follows [Google's branding guidelines](https://developers.google.com/identity/branding-guidelines), which you can copy: see the [sign-in button guide](https://nitro-google-signin.otterspark.xyz/docs/guides/sign-in-button).

**Is it a React Native library?**
No. It is built for NitroUI on Nitro 1.0 (`nitro-core`) and does not depend on `react-native`.

| Path                                                           | Contents                                                                                                                                                                                                                                               |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`packages/nitro-google-signin`](packages/nitro-google-signin) | The published package: `GoogleSignIn` spec, Swift and Kotlin implementations, Swift package and Gradle dependencies. See its [README](packages/nitro-google-signin/README.md).                                                                         |
| [`example`](example)                                           | A NitroUI app that calls every API, with a branded "Sign in with Google" button you can copy (`example/src/GoogleSignInButton.tsx`).                                                                                                                   |
| [`website`](website)                                           | The [documentation site](https://nitro-google-signin.otterspark.xyz), built with Docusaurus: `cd website && bun install && bun run start`.                                                                                                             |
| [`.agents/skills`](.agents/skills)                             | Nitro and NitroUI agent skills from [margelo/react-native-skills](https://github.com/margelo/react-native-skills/tree/main/skills) and [margelo/nitro-ui](https://github.com/margelo/nitro-ui/tree/main/.agents/skills), pinned in `skills-lock.json`. |

## Develop

```sh
bun install          # links the workspace and prepares the example
bun run specs        # regenerates nitrogen/generated after a spec change
bun run lint
bun run format       # or format:check in CI
bun run typecheck
bun run test         # TypeScript unit tests
bun run test:ios     # native harness tests in the example app, on a booted simulator
bun run test:android # native harness tests in the example app, on a running emulator or device
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the native tests and pull request checklist, and the [changelog](packages/nitro-google-signin/CHANGELOG.md) for releases.

The package pins `nitro-core` and `nitrogen` to the nightly NitroUI pins, so the whole workspace, including the NitroUI CLI that prepares the example, resolves one version. Bump them together with NitroUI.

## Run the example

The example reads its OAuth client IDs from `example/.env`, so it needs no `GoogleService-Info.plist`, `google-services.json` or edits to `Info.plist`:

```sh
cp example/.env.example example/.env
```

| Key                                  | Value                                                          |
| ------------------------------------ | -------------------------------------------------------------- |
| `NITRO_PUBLIC_GOOGLE_WEB_CLIENT_ID`  | The **Web application** client ID, used on both platforms.     |
| `NITRO_PUBLIC_GOOGLE_IOS_CLIENT_ID`  | The **iOS** client ID.                                         |
| `NITRO_PUBLIC_GOOGLE_IOS_URL_SCHEME` | The reversed iOS client ID, `com.googleusercontent.apps.<id>`. |

NitroUI passes `NITRO_PUBLIC_*` keys to the native builds: the iOS build reads them into `Info.plist` as build settings, and the Android build turns `NITRO_PUBLIC_GOOGLE_WEB_CLIENT_ID` into the `default_web_client_id` resource. The values are compiled into the app, so rebuild it after changing `.env`. On Android, also register the example's package name and the SHA-1 of `example/android/app/debug.keystore` on an Android OAuth client in the same project. Then:

```sh
cd example
bun run nitro-ui prepare
bun run ios --device <simulator-UDID>
bun run android --device <adb-serial>
```

Restore the skills on a fresh clone with `bunx skills install`.

Part of [OtterSpark OSS](https://oss.otterspark.xyz/).

## License

[MIT](LICENSE)
