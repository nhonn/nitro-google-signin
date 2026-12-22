plugins {
  id("com.android.application")
  id("org.jetbrains.kotlin.android")
  id("com.margelo.nitroui")
}

android {
  namespace = "com.example.example"
  compileSdk = 36
  ndkVersion = "29.0.14206865"
  defaultConfig {
    applicationId = "com.example.example"
    minSdk = 26
    targetSdk = 36
    versionCode = 1
    versionName = "1.0"
  }
  signingConfigs {
    getByName("debug") {
      storeFile = file("debug.keystore")
      storePassword = "android"
      keyAlias = "androiddebugkey"
      keyPassword = "android"
    }
  }
  buildTypes {
    getByName("debug") {
      signingConfig = signingConfigs.getByName("debug")
    }
    getByName("release") {
      isMinifyEnabled = true
      isShrinkResources = true
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
      // Caution! In production, you need to generate your own keystore file.
      // See https://developer.android.com/studio/publish/app-signing.
      signingConfig = signingConfigs.getByName("debug")
    }
  }
}

// The library reads the Web client ID from default_web_client_id. The NitroUI plugin adds each NITRO_PUBLIC_* key
// from the .env files as a manifest placeholder per variant, so the resource is filled from there.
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

dependencies {
  val runtime = project(":runtime")
  implementation(runtime)
}
