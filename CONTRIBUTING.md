# Contributing

Thanks for helping improve `nitro-google-signin`. Bug reports, fixes and documentation improvements are welcome.

## Before you open an issue

Most sign-in failures come from the Google Cloud setup, not the library. Check these first:

- **`DEVELOPER_ERROR` on Android**: the Android OAuth client must have your package name and the SHA-1 of every signing key: debug, upload, and the Play App Signing key. `webClientId` must be the **Web application** client ID.
- **`DEVELOPER_ERROR` on iOS**: the reversed iOS client ID must be registered under `CFBundleURLTypes` in `Info.plist`.
- **`cancelled` right after picking an account on Android**: Credential Manager reports a missing SHA-1 as a cancellation.

See the [package README](packages/nitro-google-signin/README.md#set-up-google-cloud) for the full setup. Report a bug with the [bug template](https://github.com/nhonn/nitro-google-signin/issues/new/choose), including the error code from `getGoogleSignInErrorCode(error)` and the full error message.

## Set up

You need [Bun](https://bun.sh) 1.4.4 or newer. iOS work needs Xcode 27; Android work needs the Android SDK and NDK that NitroUI requires.

```sh
bun install          # links the workspace, generates bindings and prepares the example
```

| Path                                                   | Contents                                                       |
| ------------------------------------------------------ | -------------------------------------------------------------- |
| `packages/nitro-google-signin/src`                     | The TypeScript API and the `GoogleSignIn.nitro.ts` Nitro spec. |
| `packages/nitro-google-signin/ios`                     | The Swift implementation.                                      |
| `packages/nitro-google-signin/android/src/main/java/…` | The Kotlin implementation.                                     |
| `example`                                              | A NitroUI app that calls every API, and the native tests.      |

After changing `GoogleSignIn.nitro.ts` or a type in `src/types`, regenerate the bindings with `bun run specs`. Never edit `nitrogen/generated`.

## Checks

CI runs these on every pull request. Run them before you push:

```sh
bun run lint
bun run format:check   # `bun run format` fixes formatting
bun run typecheck
bun run test
```

`bun install` sets up a pre-commit hook (`.githooks/pre-commit`) that runs the lint, format and typecheck checks.

`bun run test` runs the TypeScript unit tests. Native behaviour is covered by [nitro-ui-harness](https://www.npmjs.com/package/nitro-ui-harness) tests in `example/__tests__`, which run inside the example app:

```sh
bun run test:ios --device "<simulator name or UDID>"
bun run test:android --device <adb-serial>
```

CI builds the example and runs the harness tests on an iOS simulator and an Android emulator. Name tests that only apply to one platform `*.ios.harness.ts` or `*.android.harness.ts`.

To try a change by hand, copy `example/.env.example` to `example/.env` and fill in your OAuth client IDs, see [Run the example](README.md#run-the-example). NitroUI passes its `NITRO_PUBLIC_*` keys to the native builds, so rebuild the app after changing it. `.env` is gitignored; do not commit real client IDs.

The harness tests need a `.env` too, but not real IDs: CI copies `.env.example` as is.

## Pull requests

- Keep the Swift and Kotlin implementations in step. If a behaviour differs between platforms, document it under **Platform differences** in the package README.
- Every native failure must reject with a `[CODE]`-tagged message from `GoogleSignInErrorCode`. Add a new code to `googleSignInErrorCodes`, the README table, and both native error types.
- Add an entry under `## [Unreleased]` in [`packages/nitro-google-signin/CHANGELOG.md`](packages/nitro-google-signin/CHANGELOG.md) for user-visible changes.
- Add or update harness tests for native behaviour that can run without a Google account.

## Releasing

Maintainers release from `master`:

1. Move the `[Unreleased]` entries in the changelog under a new version heading and update the compare links.
2. Bump `version` in `packages/nitro-google-signin/package.json`.
3. Tag the commit `vX.Y.Z` and push the tag. The [Release workflow](.github/workflows/release.yml) checks that the tag matches the version, runs the checks, publishes to npm with provenance (a `-beta.1`-style version goes to the `next` dist-tag), creates the GitHub Release from the changelog section, and mirrors the package to GitHub Packages as `@nhonn/nitro-google-signin`.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
