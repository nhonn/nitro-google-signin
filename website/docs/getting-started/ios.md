---
title: iOS setup
description: Info.plist keys and URL scheme for the Google Sign-In SDK.
---

# iOS setup

The `Info.plist` keys read the `.env` values as build settings. NitroUI 0.7.0 and later defines each `NITRO_PUBLIC_*` key as one, so no xcconfig is needed:

```xml title="Info.plist"
<key>GIDClientID</key>
<string>$(NITRO_PUBLIC_GOOGLE_IOS_CLIENT_ID)</string>
<key>GIDServerClientID</key>
<string>$(NITRO_PUBLIC_GOOGLE_WEB_CLIENT_ID)</string>
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>$(NITRO_PUBLIC_GOOGLE_IOS_URL_SCHEME)</string>
    </array>
  </dict>
</array>
```

:::info Missing URL scheme
Without the URL scheme, sign-in rejects with `DEVELOPER_ERROR` instead of crashing with an Objective-C exception.
:::

## Fallbacks and URL handling

- Without `GIDClientID`, the iOS client ID falls back to `CLIENT_ID` in a bundled Firebase `GoogleService-Info.plist`.
- The SDK uses `ASWebAuthenticationSession`, so the app delegate needs no URL handling.

## Next

[Android setup](./android.md), or skip to the [quick start](./quick-start.md).
