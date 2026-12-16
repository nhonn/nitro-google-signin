---
title: Installation
description: Add nitro-google-signin to a NitroUI app.
---

# Installation

```sh
bun add nitro-google-signin
bun run nitro-ui prepare
```

The NitroUI CLI finds the package through its `nitro.json`, generates its bindings with the app's Nitrogen, and links its Swift package into the iOS build and its Kotlin sources and Gradle dependencies into the Android runtime library. There is nothing to link by hand.

## Match the `nitro-core` version

The package depends on `nitro-core` `1.0.0-alpha.nightly.137.gd4793c40b8b8` exactly, the same nightly NitroUI 0.3.0 through 0.6.1 pin, so apps on those releases need no `overrides`. Remove the `nitro-core` and `nitrogen` overrides if you added them for `nitro-google-signin` 0.1.0 or 0.1.1.

The NitroUI CLI requires every module to resolve the same `nitro-core` as the SDK. If your NitroUI release pins another nightly, override both packages in your app's `package.json`:

```json title="package.json"
{
  "overrides": {
    "nitro-core": "<the nightly your NitroUI release pins>",
    "nitrogen": "<the nightly your NitroUI release pins>"
  }
}
```

Run `bun install` and `bun run nitro-ui prepare` again after adding the overrides.

## Peer dependency

`nitro-ui-renderer` 0.3.0 or newer. NitroUI apps already depend on it.

## Next

[Create the OAuth clients](./google-cloud.md) the native SDKs need.
