---
title: Example app
description: Run the NitroUI example that calls every API.
---

# Example app

[`example`](https://github.com/nhonn/nitro-google-signin/tree/master/example) is a NitroUI app that calls every API, with the branded [sign-in button](../guides/sign-in-button.mdx) you can copy.

## Configure the client IDs

The example reads its OAuth client IDs from `example/.env`, so it needs no `GoogleService-Info.plist`, `google-services.json` or edits to `Info.plist`:

```sh
cp example/.env.example example/.env
```

| Key                     | Value                                                          |
| ----------------------- | -------------------------------------------------------------- |
| `GOOGLE_WEB_CLIENT_ID`  | The **Web application** client ID, used on both platforms.     |
| `GOOGLE_IOS_CLIENT_ID`  | The **iOS** client ID.                                         |
| `GOOGLE_IOS_URL_SCHEME` | The reversed iOS client ID, `com.googleusercontent.apps.<id>`. |

Write `KEY=value` lines without quotes or spaces around `=`, and start comments with `//`, not `#`. The iOS build reads them into `Info.plist` through `example/ios/GoogleSignIn.xcconfig`, and the Android build turns `GOOGLE_WEB_CLIENT_ID` into the `default_web_client_id` resource. The values are compiled into the app, so rebuild it after changing `.env`.

On Android, also register the example's package name and the SHA-1 of `example/android/app/debug.keystore` on an Android OAuth client in the same project.

## Run it

```sh
cd example
bun run nitro-ui prepare
bun run ios --device <simulator-UDID>
bun run android --device <adb-serial>
```
