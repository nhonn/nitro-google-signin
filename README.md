# nitro-google-signin

[![CI](https://github.com/nhonn/nitro-google-signin/actions/workflows/ci.yml/badge.svg)](https://github.com/nhonn/nitro-google-signin/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/nitro-google-signin)](https://www.npmjs.com/package/nitro-google-signin)

Google Sign-In for [NitroUI](https://nitro-ui.com) apps: Credential Manager on Android and the Google Sign-In SDK on iOS, built with Nitro 1.0 (`nitro-core` `1.0.0-alpha.nightly.138`).

```sh
bun add nitro-google-signin
```

Requires `nitro-ui-renderer` 0.3.0 or later. Setup and API: [package README](packages/nitro-google-signin/README.md).

| Path                                                           | Contents                                                                                                                                                                                                                                               |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`packages/nitro-google-signin`](packages/nitro-google-signin) | The published package: `GoogleSignIn` spec, Swift and Kotlin implementations, Swift package and Gradle dependencies. See its [README](packages/nitro-google-signin/README.md).                                                                         |
| [`example`](example)                                           | A NitroUI app that calls every API, with a branded "Sign in with Google" button you can copy (`example/src/GoogleSignInButton.tsx`).                                                                                                                   |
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

The root `overrides` pin `nitro-core` and `nitrogen` to the same nightly for the whole workspace, including the NitroUI CLI that prepares the example.

## Run the example

Put your OAuth client IDs in the example's native config: `GIDClientID`, `GIDServerClientID` and the reversed iOS client ID URL scheme in `example/ios/NitroUI/Info.plist`, and `default_web_client_id` in `example/android/app/src/main/res/values/google_sign_in.xml`. Then:

```sh
cd example
bun run nitro-ui prepare
bun run ios --device <simulator-UDID>
bun run android --device <adb-serial>
```

Restore the skills on a fresh clone with `bunx skills install`.

## License

[MIT](LICENSE)
