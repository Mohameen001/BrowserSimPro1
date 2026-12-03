# BrowserSim Pro — Android Studio Project

This is the native Android client project for BrowserSim Pro.

## What it includes
- Native Android app interface.
- Built-in Android WebView for opening websites on the phone.
- Remote test controls for Windows/Linux/Android device profiles.
- Browser engine selection: Chrome/Chromium, Firefox, WebKit, and Edge (Edge requires a Windows runner).
- Fast/normal/slow network profiles.
- API-key protected connection to a remote Playwright runner.
- Proxy/IP configuration is managed securely on the backend with environment secrets.

## Important technical distinction
The Android app's built-in WebView is the actual on-phone browsing component. Desktop browser engines and cross-OS tests run on the remote Playwright server. Selecting Android/Windows/Linux configures a test profile; it does not boot a full operating system emulator. WebView is not a replacement for the separately installed Chrome or Firefox apps.

## Build APK with Android Studio
1. Install Android Studio on a Windows, macOS or Linux computer.
2. Extract this ZIP.
3. In Android Studio choose **Open** and select the extracted `BrowserSimPro-AndroidStudio` folder (the one containing `settings.gradle.kts`).
4. Allow Gradle sync. Use JDK 17 when prompted.
5. Connect an Android phone with USB debugging enabled, or choose an emulator.
6. Click **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
7. The debug APK is normally created at `app/build/outputs/apk/debug/app-debug.apk`.
8. Transfer that APK to your Android phone and tap it to install. Allow installation from that source if Android asks.

For a release APK, use **Build > Generate Signed Bundle / APK > APK**, create a signing key, and keep the keystore private.

## Configure the backend
Enter the HTTPS backend base URL and private API key in the app. The backend must implement the API described in `backend/README.md`, use an allowlist of authorized target websites, and run Playwright in a persistent/container-capable environment.

## Build limitation in this package
This environment does not include the Android SDK or Gradle, so a compiled APK cannot be produced here. The complete Android Studio source project and build configuration are included; Android Studio can compile it.
