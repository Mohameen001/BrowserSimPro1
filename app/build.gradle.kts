plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.browsersim.pro"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.browsersim.pro"
        minSdk = 23
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }
}
