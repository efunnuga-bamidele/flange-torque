plugins {
    id("com.android.application")
}

// SemVer from the git tag in CI (v1.2.3 -> 1.2.3); local builds fall back to 1.0.0.
val versionNameValue: String = (System.getenv("APP_VERSION") ?: "1.0.0").removePrefix("v")
val versionParts = versionNameValue.split(".").map { it.toIntOrNull() ?: 0 } + listOf(0, 0, 0)
val versionCodeValue = versionParts[0] * 10000 + versionParts[1] * 100 + versionParts[2]

android {
    namespace = "uk.dele.flangetorque"
    compileSdk = 34

    defaultConfig {
        applicationId = "uk.dele.flangetorque"
        minSdk = 24
        targetSdk = 34
        versionCode = versionCodeValue
        versionName = versionNameValue
    }

    signingConfigs {
        create("release") {
            val ks = System.getenv("KEYSTORE_PATH")
            if (ks != null && file(ks).exists()) {
                storeFile = file(ks)
                storePassword = System.getenv("KEYSTORE_PASSWORD")
                keyAlias = System.getenv("KEY_ALIAS")
                keyPassword = System.getenv("KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            val release = signingConfigs.getByName("release")
            signingConfig = if (release.storeFile != null) release else signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
