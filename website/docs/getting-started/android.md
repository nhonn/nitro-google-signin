---
title: Android setup
description: Generate the default_web_client_id resource from .env.
---

# Android setup

No manifest changes are needed. The Web client ID comes from the `default_web_client_id` string resource, which the app module's `build.gradle.kts` fills from the manifest placeholder NitroUI 0.7.0 and later adds for the `.env` key:

```kotlin title="android/app/build.gradle.kts"
androidComponents {
  onVariants { variant ->
    variant.resValues.put(
      variant.makeResValueKey("string", "default_web_client_id"),
      variant.manifestPlaceholders.map {
        com.android.build.api.variant.ResValue(it["NITRO_PUBLIC_GOOGLE_WEB_CLIENT_ID"] ?: "")
      },
    )
  }
}
```

The Google Services Gradle plugin generates the same resource from `google-services.json`; use one or the other.

## Release builds

The package ships the Credential Manager keep rules for minified release builds. No ProGuard or R8 configuration is needed in the app.

## Signing keys

The Android OAuth client is not passed to the library, but Google matches the app against it. Register the package name and the SHA-1 of every key that signs the app: debug, upload, and the Play App Signing key. See [Google Cloud setup](./google-cloud.md).

## Next

[Quick start](./quick-start.md).
